package io.github.nika221bit.gandalf;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebBackForwardList;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;

/** The whole app: one screen that shows the Gandalf website. New problems and changes on the site appear here by themselves. */
public class Main extends Activity {
    static final String HOST = "gandalf-gules.vercel.app";
    static final String HOME = "https://" + HOST + "/index.html";
    static final String OFFLINE = "file:///android_asset/offline.html";
    static final int PICK = 1;

    WebView web;
    View top, bottom; // the strips behind the phone's status bar and navigation bar
    ValueCallback<Uri[]> picking;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        top = new View(this);
        bottom = new View(this);
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.addView(top, new LinearLayout.LayoutParams(-1, 0));
        page.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        page.addView(bottom, new LinearLayout.LayoutParams(-1, 0));
        page.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                height(top, in.getSystemWindowInsetTop());
                height(bottom, in.getSystemWindowInsetBottom()); // also makes room for the keyboard
                v.setPadding(in.getSystemWindowInsetLeft(), 0, in.getSystemWindowInsetRight(), 0);
                return in.consumeSystemWindowInsets();
            }
        });
        setContentView(page);
        colors(getPreferences(MODE_PRIVATE).getBoolean("light", false));

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // keeps the login, progress, language and theme
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true); // for the chosen profile picture
        s.setUserAgentString(s.getUserAgentString() + " GandalfApp/1");
        web.addJavascriptInterface(new Bridge(), "GandalfApp");
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Files());
        web.setDownloadListener(new DownloadListener() { // the browser downloads files, for example a new version of this app
            @Override public void onDownloadStart(String url, String agent, String disposition, String type, long size) {
                outside(Uri.parse(url));
            }
        });
        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
    }

    void outside(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException e) { /* nothing on the phone opens it */ }
    }

    static void height(View v, int h) {
        if (v.getLayoutParams().height == h) return;
        v.getLayoutParams().height = h;
        v.requestLayout();
    }

    void colors(boolean light) {
        int up = Color.parseColor(light ? "#DCDFE5" : "#1F2024"), down = Color.parseColor(light ? "#CDD1D9" : "#1B1C20");
        top.setBackgroundColor(up);
        bottom.setBackgroundColor(down);
        web.setBackgroundColor(up);
        getWindow().setStatusBarColor(up);
        getWindow().setNavigationBarColor(down);
        int flags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
        if (light) flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 0x10; // 0x10: dark buttons on a light navigation bar
        getWindow().getDecorView().setSystemUiVisibility(flags);
    }

    /** The site calls GandalfApp.theme(...) when the student switches between dark and light. */
    class Bridge {
        @JavascriptInterface public void theme(final boolean light) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    getPreferences(MODE_PRIVATE).edit().putBoolean("light", light).apply();
                    colors(light);
                }
            });
        }
    }

    class Pages extends WebViewClient {
        // Only the Gandalf site opens inside the app. Every other address goes to the phone's browser.
        // (No @Override: the build tools here know only Android 6, and this method came with Android 7.)
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if ("https".equals(u.getScheme()) && HOST.equals(u.getHost())) return false;
            outside(u);
            return true;
        }
        @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (!r.isForMainFrame()) return;
            v.loadUrl(OFFLINE);
        }
        @Override public void onPageFinished(WebView v, String url) {
            if (v.getUrl() == null || !v.getUrl().startsWith("https://" + HOST)) return;
            WebBackForwardList past = v.copyBackForwardList();
            for (int i = 0; i < past.getSize(); i++)
                if (OFFLINE.equals(past.getItemAtIndex(i).getUrl())) {
                    v.clearHistory(); // so that "back" does not return to the "no internet" page
                    return;
                }
        }
    }

    class Files extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> result, FileChooserParams p) {
            if (picking != null) picking.onReceiveValue(null);
            picking = result;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
            try {
                startActivityForResult(i, PICK);
            } catch (ActivityNotFoundException e) {
                picking = null;
                return false;
            }
            return true;
        }
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code != PICK || picking == null) return;
        picking.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        picking = null;
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
