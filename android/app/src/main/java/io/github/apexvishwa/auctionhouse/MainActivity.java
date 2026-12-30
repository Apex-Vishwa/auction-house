package io.github.apexvishwa.auctionhouse;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Shows the game, which is packed inside the app, in one full-screen web view. */
public class MainActivity extends Activity {
    // A name reserved by Google for files inside an app; nothing is fetched from it.
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    @Override
    @SuppressLint("SetJavaScriptEnabled") // only the game's own files are ever loaded
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(Color.WHITE);
        web = new WebView(this);
        box.addView(web);
        setContentView(box);

        if (Build.VERSION.SDK_INT >= 30) {
            // Keep the game clear of the status bar, navigation bar, camera cut-out and keyboard.
            box.setOnApplyWindowInsetsListener((v, in) -> {
                Insets i = in.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new Client());
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private void back() {
        // The game says "exit" when there is nothing left to go back from.
        web.evaluateJavascript("window.appBack?appBack():'exit'", r -> {
            if (!"\"handled\"".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    @SuppressLint("GestureBackNavigation") // used on Android 12 and older only
    public void onBackPressed() {
        back();
    }

    @Override
    protected void onDestroy() {
        if (web != null) web.destroy();
        super.onDestroy();
    }

    private class Bridge {
        @JavascriptInterface
        public void postMessage(String m) {
            if (m == null || !m.startsWith("copy:")) return;
            runOnUiThread(() -> getSystemService(ClipboardManager.class)
                    .setPrimaryClip(ClipData.newPlainText("Auction House", m.substring(5))));
        }
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String p = u.getPath();
            try {
                return new WebResourceResponse(mime(p), p.endsWith(".woff2") ? null : "utf-8",
                        getAssets().open("site" + p));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                        new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if (HOST.equals(u.getHost())) return false;
            if ("https".equals(u.getScheme()) || "mailto".equals(u.getScheme())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (ActivityNotFoundException ignored) {
                    // No app can open it, so stay in the game.
                }
            }
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            recreate(); // the game reloads its saved auction
            return true;
        }
    }

    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }
}
