package com.knackeredtv.android;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.annotation.OptIn;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.ui.PlayerView;
import java.text.DateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

/** The signed-in shell: a Home screen with shortcut tiles, plus a slim top bar of the same tiles on every other page. */
@OptIn(markerClass = UnstableApi.class)
public final class HomeActivity extends Activity {
    private final Map<String, Page> pages = new HashMap<>();
    private final Map<String, LinearLayout> navItems = new LinkedHashMap<>();
    private FrameLayout pageHost, overlayHost;
    private LinearLayout topBar;
    private String current;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        Ui.allowCutout(this);
        if (Session.profile == null) {
            startActivity(new Intent(this, LoginActivity.class));
            finish();
            return;
        }
        FrameLayout root = new FrameLayout(this);
        LinearLayout column = new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);
        int margin = Ui.dp(this, Ui.compact(this) ? 10 : 16);
        root.addView(column, new FrameLayout.LayoutParams(-1, -1));
        Ui.applyInsets(root, margin);

        topBar = buildTopBar();
        column.addView(topBar, Ui.margins(new LinearLayout.LayoutParams(-1, -2), 0, 0, 0, Ui.dp(this, Ui.compact(this) ? 8 : 12)));
        FrameLayout content = new FrameLayout(this);
        pageHost = new FrameLayout(this);
        overlayHost = new FrameLayout(this);
        content.addView(pageHost, new FrameLayout.LayoutParams(-1, -1));
        content.addView(overlayHost, new FrameLayout.LayoutParams(-1, -1));
        column.addView(content, new LinearLayout.LayoutParams(-1, 0, 1));
        buildMini(root);
        setContentView(root);
        select("home");
        if (UpdateChecker.last != null) showUpdateBadge();
        else Session.run(this, () -> UpdateChecker.check(UpdateChecker.currentVersion(this)), r -> showUpdateBadge(), null);
    }

    /** Marks the Settings entry when a newer release is out; the change log is on the Settings page. */
    void showUpdateBadge() {
        if (UpdateChecker.last == null) return;
        boolean available = UpdateChecker.last.updateAvailable();
        LinearLayout item = navItems.get("settings");
        if (item != null) NavTiles.setLabel(item, available ? "Settings  ● Update" : "Settings");
        Page home = pages.get("home");
        if (home instanceof HomePage) ((HomePage) home).setUpdateBadge(available);
    }

    /** Labels only fit beside the icons on wide screens; phones show icons alone. */
    private boolean topBarLabels() { return Ui.widthDp(this) >= 900; }

    private LinearLayout buildTopBar() {
        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        int gap = Ui.dp(this, 6);

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.kn_logo);
        logo.setFocusable(true);
        logo.setClickable(true);
        logo.setContentDescription("Home");
        logo.setOnClickListener(v -> select("home"));
        int logoSize = Ui.dp(this, Ui.compact(this) ? 34 : 44);
        bar.addView(logo, new LinearLayout.LayoutParams(logoSize, logoSize));

        LinearLayout tiles = new LinearLayout(this);
        boolean labels = topBarLabels();
        for (NavTiles.Item item : NavTiles.items(true)) {
            LinearLayout tile = NavTiles.tile(this, item, false, labels, () -> select(item.id));
            tiles.addView(tile, Ui.margins(new LinearLayout.LayoutParams(-2, Ui.dp(this, Ui.compact(this) ? 36 : 42)), gap, 0, 0, 0));
            navItems.put(item.id, tile);
        }
        HorizontalScrollView scroller = new HorizontalScrollView(this);
        scroller.setHorizontalScrollBarEnabled(false);
        scroller.addView(tiles);
        bar.addView(scroller, new LinearLayout.LayoutParams(0, -2, 1));

        LinearLayout switcher = NavTiles.tile(this, new NavTiles.Item("switch", R.drawable.ic_user, "Switch profile"), false, labels, this::finish);
        bar.addView(switcher, Ui.margins(new LinearLayout.LayoutParams(-2, Ui.dp(this, Ui.compact(this) ? 36 : 42)), gap, 0, 0, 0));
        return bar;
    }

    private Page page(String id) {
        Page page = pages.get(id);
        if (page == null) {
            switch (id) {
                case "home": page = new HomePage(this); break;
                case "movies": page = new BrowsePage(this, true); break;
                case "series": page = new BrowsePage(this, false); break;
                case "favorites": page = new FavoritesPage(this); break;
                case "search": page = new SearchPage(this); break;
                case "settings": page = new SettingsPage(this); break;
                default: page = new LiveTvPage(this);
            }
            pages.put(id, page);
        }
        return page;
    }

    void select(String id) {
        overlayHost.removeAllViews();
        pageHost.setVisibility(View.VISIBLE);
        current = id;
        pageHost.removeAllViews();
        Page page = page(id);
        pageHost.addView(page.view(), new FrameLayout.LayoutParams(-1, -1));
        // Home carries its own large tile row, so the top bar is only for the other pages
        topBar.setVisibility("home".equals(id) ? View.GONE : View.VISIBLE);
        for (Map.Entry<String, LinearLayout> entry : navItems.entrySet()) {
            NavTiles.setSelected(entry.getValue(), entry.getKey().equals(id));
        }
        page.onShow();
    }

    /** Shows a detail screen on top of the current page. */
    void showOverlay(View view) {
        pageHost.setVisibility(View.GONE);
        view.setBackgroundResource(R.drawable.bg_app);
        overlayHost.addView(view, new FrameLayout.LayoutParams(-1, -1));
    }

    void closeOverlay() {
        int count = overlayHost.getChildCount();
        if (count > 0) overlayHost.removeViewAt(count - 1);
        if (overlayHost.getChildCount() == 0) pageHost.setVisibility(View.VISIBLE);
    }

    void openMovie(Media.Poster poster) { showOverlay(new MovieDetailView(this, poster)); }

    void openSeries(Media.Poster poster) { showOverlay(new SeriesDetailView(this, poster)); }

    @Override public void onBackPressed() {
        if (overlayHost.getChildCount() > 0) {
            closeOverlay();
            return;
        }
        Page page = pages.get(current);
        if (page != null && page.onBack()) return;
        if (!"home".equals(current)) {
            select("home");
            return;
        }
        super.onBackPressed();
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) PlayerActivity.immersive(this);
    }

    @Override protected void onResume() {
        super.onResume();
        refreshMini();
        // Watch progress changes while the player is open
        Page page = pages.get(current);
        if (page != null && overlayHost != null && overlayHost.getChildCount() == 0) page.onShow();
    }

    @Override protected void onStart() {
        super.onStart();
        Playback.addListener(playbackListener);
        refreshMini();
    }

    @Override protected void onStop() {
        Playback.removeListener(playbackListener);
        if (miniView != null) miniView.setPlayer(null);
        // Leaving the app pauses playback; opening the full-screen player must not
        if (!Playback.fullScreenVisible) Playback.pauseForBackground();
        super.onStop();
    }

    @Override protected void onDestroy() {
        if (isFinishing() && Session.profile != null) Playback.stop();
        super.onDestroy();
    }

    // ---- Mini player: keeps playing in the corner after leaving full screen ----

    private FrameLayout mini;
    private PlayerView miniView;
    private TextView miniTitle, miniStatus, miniMute, miniExpand, miniClose;
    private final Playback.Listener playbackListener = this::refreshMini;

    private void expandMini() {
        if (Playback.failed) Playback.retry();
        else PlayerActivity.open(this);
    }

    private boolean miniShowing() { return mini != null && mini.getVisibility() == View.VISIBLE; }

    // Remote shortcuts so the mini player never needs a long walk across the screen: Stop closes it, Menu jumps to it
    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        if (miniShowing() && event.getAction() == KeyEvent.ACTION_DOWN && event.getRepeatCount() == 0) {
            int key = event.getKeyCode();
            if (key == KeyEvent.KEYCODE_MEDIA_STOP) {
                Playback.stop();
                return true;
            }
            if (key == KeyEvent.KEYCODE_MENU) {
                miniClose.requestFocus();
                return true;
            }
        }
        return super.dispatchKeyEvent(event);
    }

    private TextView miniButton(String label, String description, Runnable action) {
        TextView button = Ui.text(this, label, 14, Ui.WHITE, false);
        button.setGravity(Gravity.CENTER);
        button.setBackgroundResource(R.drawable.bg_star);
        button.setFocusable(true);
        button.setClickable(true);
        button.setContentDescription(description);
        button.setOnClickListener(v -> action.run());
        return button;
    }

    private void buildMini(FrameLayout root) {
        int width = Ui.dp(this, Ui.compact(this) ? 220 : 288);
        mini = new FrameLayout(this);
        mini.setBackgroundColor(0xFF000000);
        mini.setElevation(Ui.dp(this, 8));
        mini.setVisibility(View.GONE);
        Ui.roundClip(mini, 12);

        miniView = new PlayerView(this);
        miniView.setUseController(false);
        miniView.setShowBuffering(PlayerView.SHOW_BUFFERING_ALWAYS);
        mini.addView(miniView, new FrameLayout.LayoutParams(-1, -1));

        miniStatus = Ui.text(this, "", 12, Ui.WHITE, false);
        miniStatus.setGravity(Gravity.CENTER);
        miniStatus.setPadding(Ui.dp(this, 10), Ui.dp(this, 26), Ui.dp(this, 10), 0);
        mini.addView(miniStatus, new FrameLayout.LayoutParams(-1, -1, Gravity.CENTER));

        // Tap the picture to go full screen, or to retry when the stream failed. Not a D-pad stop:
        // the buttons above do the same job and the remote would otherwise land here instead of on them.
        View tap = new View(this);
        tap.setClickable(true);
        tap.setBackgroundResource(R.drawable.bg_mini_border);
        tap.setContentDescription("Expand to full screen");
        tap.setOnClickListener(v -> expandMini());
        mini.addView(tap, new FrameLayout.LayoutParams(-1, -1));

        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setBackground(new android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM, new int[]{0xCC000000, 0x00000000}));
        int pad = Ui.dp(this, 6);
        bar.setPadding(Ui.dp(this, 10), pad, pad, Ui.dp(this, 14));
        miniTitle = Ui.text(this, "", 12, Ui.WHITE, true);
        miniTitle.setSingleLine(true);
        miniTitle.setEllipsize(TextUtils.TruncateAt.END);
        bar.addView(miniTitle, new LinearLayout.LayoutParams(0, -2, 1));
        int size = Ui.dp(this, 36);
        LinearLayout.LayoutParams buttonParams = Ui.margins(new LinearLayout.LayoutParams(size, size), Ui.dp(this, 4), 0, 0, 0);
        miniMute = miniButton("🔊", "Mute", () -> Playback.setMuted(!Playback.muted));
        miniExpand = miniButton("⤢", "Expand to full screen", this::expandMini);
        miniClose = miniButton("✕", "Close the mini player", Playback::stop);
        bar.addView(miniMute, buttonParams);
        bar.addView(miniExpand, buttonParams);
        bar.addView(miniClose, buttonParams);
        mini.addView(bar, new FrameLayout.LayoutParams(-1, -2, Gravity.TOP));

        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(width, Math.round(width * 9f / 16f), Gravity.BOTTOM | Gravity.END);
        int margin = Ui.dp(this, 8);
        params.setMargins(margin, margin, margin, margin);
        root.addView(mini, params);
    }

    private void refreshMini() {
        if (mini == null) return;
        boolean show = Playback.hasMedia() && !Playback.fullScreenVisible;
        mini.setVisibility(show ? View.VISIBLE : View.GONE);
        if (!show) {
            miniView.setPlayer(null);
            return;
        }
        if (miniView.getPlayer() != Playback.player()) miniView.setPlayer(Playback.player());
        miniTitle.setText(Playback.title());
        miniMute.setText(Playback.muted ? "🔇" : "🔊");
        miniMute.setContentDescription(Playback.muted ? "Unmute" : "Mute");
        miniStatus.setText(Playback.failed ? Playback.status + "\nTap to retry" : Playback.status);
        miniStatus.setVisibility(Playback.status.isEmpty() ? View.GONE : View.VISIBLE);
        Playback.resumeFromBackground();
    }
}
