package com.qestban.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.List;

// ذخیره و زمان‌بندی یادآوری‌ها (SharedPreferences + AlarmManager)
final class ReminderStore {

    private ReminderStore() {}

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getSharedPreferences("qestban_reminders", Context.MODE_PRIVATE);
    }

    static JSONArray all(Context ctx) {
        try {
            return new JSONArray(prefs(ctx).getString("items", "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    private static void save(Context ctx, JSONArray arr) {
        prefs(ctx).edit().putString("items", arr.toString()).apply();
    }

    private static PendingIntent alarmPi(Context ctx, JSONObject o) {
        try {
            Intent i = new Intent(ctx, ReminderReceiver.class);
            i.putExtra("id", o.optString("id"));
            i.putExtra("title", o.optString("title"));
            i.putExtra("body", o.optString("body"));
            i.putExtra("path", o.optString("path"));
            return PendingIntent.getBroadcast(
                    ctx,
                    o.optString("id").hashCode(),
                    i,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        } catch (Exception e) {
            return null;
        }
    }

    private static void setAlarm(Context ctx, AlarmManager am, long at, PendingIntent pi) {
        if (Build.VERSION.SDK_INT >= 23) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } else {
            am.set(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    // همگام‌سازی کامل: لغو همه یادآوری‌های قبلی و زمان‌بندی فهرست جدید
    static void sync(Context ctx, List<JSONObject> keep) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;

        JSONArray old = all(ctx);
        for (int i = 0; i < old.length(); i++) {
            try {
                PendingIntent pi = alarmPi(ctx, old.getJSONObject(i));
                if (pi != null) am.cancel(pi);
            } catch (Exception ignored) {}
        }

        JSONArray arr = new JSONArray();
        long now = System.currentTimeMillis();
        for (JSONObject o : keep) {
            try {
                long at = o.optLong("at", 0);
                if (at <= now) continue;
                PendingIntent pi = alarmPi(ctx, o);
                if (pi != null) {
                    setAlarm(ctx, am, at, pi);
                    arr.put(o);
                }
            } catch (Exception ignored) {}
        }
        save(ctx, arr);
    }

    // زمان‌بندی مجدد بعد از ری‌استارت گوشی
    static void rescheduleAll(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        JSONArray arr = all(ctx);
        long now = System.currentTimeMillis();
        for (int i = 0; i < arr.length(); i++) {
            try {
                JSONObject o = arr.getJSONObject(i);
                long at = o.optLong("at", 0);
                if (at <= now) continue;
                PendingIntent pi = alarmPi(ctx, o);
                if (pi != null) setAlarm(ctx, am, at, pi);
            } catch (Exception ignored) {}
        }
    }
}
