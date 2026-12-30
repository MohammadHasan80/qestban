package com.qestban.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

// بعد از ری‌استارت گوشی، یادآوری‌ها را دوباره زمان‌بندی کن
public class BootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            ReminderStore.rescheduleAll(ctx);
        }
    }
}
