package in.mathsphere.app;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.DisplayCutout;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/** MathSphere for Android. The whole game is inside the app, so it also works without internet. */
public class Main extends Activity {
    /** A name that Google keeps free for files inside an app; nothing is ever fetched from there. */
    static final String HOST = "appassets.androidplatform.net";
    static final String START = "https://" + HOST + "/index.html";

    private FrameLayout frame;
    private WebView web;
    private long lastBack;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        frame = new FrameLayout(this);
        // keep the buttons of the game away from the camera hole and above the keyboard
        frame.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                int l = 0, t = 0, r = 0, b = 0;
                if (Build.VERSION.SDK_INT >= 28) {
                    DisplayCutout c = in.getDisplayCutout();
                    if (c != null) {
                        l = c.getSafeInsetLeft(); t = c.getSafeInsetTop(); r = c.getSafeInsetRight(); b = c.getSafeInsetBottom();
                    }
                }
                if (Build.VERSION.SDK_INT >= 30) b = Math.max(b, in.getInsets(WindowInsets.Type.ime()).bottom);
                v.setPadding(l, t, r, b);
                return in;
            }
        });
        setContentView(frame);
        makeWeb();
        fullScreen();
    }

    private void makeWeb() {
        web = new WebView(this);
        web.setBackgroundColor(0xFFFFC94D);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(), "MathSphereApp");
        web.setWebViewClient(new Files());
        frame.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(START);
    }

    /** Gives the game its files from the app. */
    class Files extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            return HOST.equals(q.getUrl().getHost()) ? file(q.getUrl().getPath()) : null;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            if (HOST.equals(q.getUrl().getHost())) return false;
            open(q.getUrl());
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // the phone needed the memory: open the game again; progress is saved
            frame.removeView(web);
            web.destroy();
            makeWeb();
            return true;
        }
    }

    WebResourceResponse file(String path) {
        if (path == null || path.equals("/")) path = "/index.html";
        Map<String, String> h = new HashMap<String, String>();
        try {
            if (path.contains("..")) throw new IOException(path);
            InputStream in = getAssets().open("www" + path);
            h.put("Cache-Control", "no-cache");
            return new WebResourceResponse(type(path), text(path) ? "utf-8" : null, 200, "OK", h, in);
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", h, new ByteArrayInputStream(new byte[0]));
        }
    }

    static boolean text(String p) {
        return p.endsWith(".html") || p.endsWith(".js") || p.endsWith(".css") || p.endsWith(".json") || p.endsWith(".webmanifest");
    }

    static String type(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg")) return "image/jpeg";
        if (p.endsWith(".mp4")) return "video/mp4";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    private void open(Uri u) {
        String s = u.getScheme();
        if (!"https".equals(s) && !"http".equals(s)) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (Exception e) {
            // no browser on this phone
        }
    }

    /** What the game may ask the phone: only to keep the certificate as a picture. */
    class Bridge {
        @JavascriptInterface
        public void saveImage(final String data) {
            boolean ok = false;
            try {
                byte[] b = Base64.decode(data.substring(data.indexOf(',') + 1), Base64.DEFAULT);
                String name = "MathSphere-certificate-" + System.currentTimeMillis() + ".png";
                OutputStream out;
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Images.Media.DISPLAY_NAME, name);
                    v.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                    v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/MathSphere");
                    Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    out = getContentResolver().openOutputStream(u);
                } else {
                    out = new FileOutputStream(new File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), name));
                }
                out.write(b);
                out.close();
                ok = true;
            } catch (Exception e) {
                // told to the player below
            }
            final String m = ok ? "Saved in Pictures / MathSphere" : "Could not save the picture";
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Toast.makeText(Main.this, m, Toast.LENGTH_LONG).show();
                }
            });
        }
    }

    /** Back closes the open card, map or lesson. In the open world, two taps on Back close the app. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.mathBack&&mathBack())", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if ("true".equals(v)) return;
                long now = System.currentTimeMillis();
                if (now - lastBack < 2500) finish();
                else {
                    lastBack = now;
                    Toast.makeText(Main.this, "Press Back again to close", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void fullScreen() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean on) {
        super.onWindowFocusChanged(on);
        if (on) fullScreen();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        fullScreen();
    }

    @Override
    protected void onDestroy() {
        frame.removeAllViews();
        web.destroy();
        super.onDestroy();
    }
}
