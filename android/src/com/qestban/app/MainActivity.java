package com.qestban.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.KeyEvent;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {

    private static final int REQ_FILE = 1001;
    private static final int REQ_NOTIF = 1002;

    public static final String CHANNEL_ID = "reminders";

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private String pendingPath;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        pendingPath = getIntent().getStringExtra("path");
        ensureChannel(this);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);   // localStorage برای ذخیره داده‌ها
        s.setDatabaseEnabled(true);
        s.setAllowContentAccess(true);
        s.setAllowFileAccess(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setTextZoom(100); // بزرگ‌نمایی متن سیستم را نادیده بگیر (ظاهر ثابت مثل وب)

        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                // ناوبری به قسط مربوطه وقتی از اعلان باز شده
                if (pendingPath != null) {
                    final String p = pendingPath;
                    pendingPath = null;
                    view.evaluateJavascript("try{location.hash='" + p + "'}catch(e){}", null);
                }
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            // انتخاب فایل برای «بازگردانی از فایل»
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    startActivityForResult(Intent.createChooser(i, "Select file"), REQ_FILE);
                    return true;
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
            }
        });

        // ذخیره فایل پشتیبان (data: URL از دکمه «دانلود نسخه پشتیبان»)
        web.setDownloadListener((url, userAgent, contentDisposition, mimetype, contentLength) -> {
            if (url != null && url.startsWith("data:")) saveDataUrl(url);
        });

        // پل جاوااسکریپت: تم سیستم، وضعیت اعلان و زمان‌بندی یادآوری‌ها
        web.addJavascriptInterface(new NativeBridge(), "QestbanNative");

        web.setBackgroundColor(0xFFFAF3E3); // همرنگ پس‌زمینه اپ تا فلش سفید نیفتد
        web.loadUrl("file:///android_asset/www/index.html");

        setContentView(web);
    }

    // ————— پل جاوااسکریپت —————

    private class NativeBridge {

        @JavascriptInterface
        public boolean isSystemDark() {
            int night = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
            return night == Configuration.UI_MODE_NIGHT_YES;
        }

        @JavascriptInterface
        public boolean notificationsEnabled() {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 24) return nm != null && nm.areNotificationsEnabled();
            return true;
        }

        @JavascriptInterface
        public void requestNotifications() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33) {
                    requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
                } else {
                    dispatchNotifResult();
                }
            });
        }

        @JavascriptInterface
        public String scheduledReminders() {
            try {
                return ReminderStore.all(MainActivity.this).toString();
            } catch (Exception e) {
                return "[]";
            }
        }

        @JavascriptInterface
        public void syncReminders(String json) {
            try {
                JSONArray arr = new JSONArray(json);
                List<JSONObject> keep = new ArrayList<>();
                long now = System.currentTimeMillis();
                for (int i = 0; i < arr.length(); i++) {
                    JSONObject o = arr.getJSONObject(i);
                    if (o.optLong("at", 0) > now) keep.add(o);
                }
                ReminderStore.sync(MainActivity.this, keep);
            } catch (Exception ignored) {
                // خطای ورودی؛ برنامه وب خودش پیام می‌دهد
            }
        }
    }

    private void dispatchNotifResult() {
        boolean ok;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 24) ok = nm != null && nm.areNotificationsEnabled();
        else ok = true;
        web.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('qestban-notif-result',{detail:{granted:" + (ok ? "true" : "false") + "}}))",
                null);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == REQ_NOTIF) {
            dispatchNotifResult();
            return;
        }
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        // باز شدن از اعلان وقتی برنامه در حال اجراست
        String path = intent.getStringExtra("path");
        if (path != null && web != null) {
            web.evaluateJavascript("try{location.hash='" + path + "'}catch(e){}", null);
        }
    }

    public static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "یادآوری اقساط", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("یادآوری سررسید اقساط");
            nm.createNotificationChannel(ch);
        }
    }

    // ————— انتخاب فایل بازگردانی —————

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            if (fileCallback != null) {
                Uri[] results = null;
                if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
                fileCallback.onReceiveValue(results);
                fileCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    // ————— ذخیره پشتیبان —————

    private void saveDataUrl(String url) {
        String where;
        try {
            int comma = url.indexOf(',');
            String meta = url.substring(5, comma);
            String payload = url.substring(comma + 1);
            byte[] bytes;
            if (meta.endsWith(";base64")) {
                bytes = Base64.decode(payload, Base64.DEFAULT);
            } else {
                bytes = URLDecoder.decode(payload, "UTF-8").getBytes(StandardCharsets.UTF_8);
            }
            String name = "qestban-backup-" + System.currentTimeMillis() + ".json";
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                v.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                    os.write(bytes);
                }
                where = "Downloads/" + name;
            } else {
                File dir = getExternalFilesDir(null);
                if (dir == null) dir = getFilesDir();
                File f = new File(dir, name);
                try (FileOutputStream fos = new FileOutputStream(f)) {
                    fos.write(bytes);
                }
                where = f.getAbsolutePath();
            }
            Toast.makeText(this, "پشتیبان ذخیره شد:\n" + where, Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            Toast.makeText(this, "ذخیره پشتیبان انجام نشد", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        // دکمه بازگشت: اول تاریخچه وب، بعد خروج
        if (keyCode == KeyEvent.KEYCODE_BACK && web != null && web.canGoBack()) {
            web.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }
}
