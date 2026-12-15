package com.knackeredtv.android;

import android.view.Gravity;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import com.bumptech.glide.Glide;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** The landing screen: featured banner, shortcut tiles, Continue Watching and Trending Now. */
final class HomePage extends Page {
    private final boolean compact = Ui.compact(context);
    private HeroBanner hero;
    private final java.util.Map<String, LinearLayout> tiles = new java.util.HashMap<>();
    private LinearLayout resumeBody, trendingBody;
    private boolean loading;
    private String featuredKey;

    HomePage(HomeActivity home) { super(home); }

    @Override View build() {
        LinearLayout column = new LinearLayout(context);
        column.setOrientation(LinearLayout.VERTICAL);

        hero = new HeroBanner(home);
        column.addView(hero, new LinearLayout.LayoutParams(-1, 0, 1));

        LinearLayout row = new LinearLayout(context);
        int gap = Ui.dp(context, compact ? 8 : 12);
        for (NavTiles.Item item : NavTiles.items(false)) {
            LinearLayout tile = NavTiles.tile(context, item, true, true, () -> home.select(item.id));
            tiles.put(item.id, tile);
            row.addView(tile, Ui.margins(new LinearLayout.LayoutParams(0, -1, 1), row.getChildCount() == 0 ? 0 : gap, 0, 0, 0));
        }
        column.addView(row, Ui.margins(new LinearLayout.LayoutParams(-1, Ui.dp(context, compact ? 44 : 70)), 0, gap, 0, 0));

        LinearLayout bottom = new LinearLayout(context);
        int bottomHeight = Ui.dp(context, compact ? 112 : Math.max(150, Math.min(240, Math.round(Ui.heightDp(context) * 0.27f))));
        LinearLayout resumePanel = panel("Continue Watching", R.drawable.ic_clock, false);
        resumeBody = (LinearLayout) resumePanel.getChildAt(1);
        LinearLayout trendingPanel = panel("Trending Now", R.drawable.ic_flame, true);
        trendingBody = (LinearLayout) trendingPanel.getChildAt(1);
        bottom.addView(resumePanel, new LinearLayout.LayoutParams(0, -1, 42));
        bottom.addView(trendingPanel, Ui.margins(new LinearLayout.LayoutParams(0, -1, 58), gap, 0, 0, 0));
        column.addView(bottom, Ui.margins(new LinearLayout.LayoutParams(-1, bottomHeight), 0, gap, 0, 0));
        return column;
    }

    /** A panel is [header, body]; the body is what gets refilled. */
    private LinearLayout panel(String heading, int icon, boolean gradientIcon) {
        LinearLayout panel = Ui.panel(context);
        int pad = Ui.dp(context, compact ? 8 : 16);
        panel.setPadding(pad, pad, pad, pad);
        LinearLayout header = new LinearLayout(context);
        header.setGravity(Gravity.CENTER_VERTICAL);
        GradientIcon glyph = new GradientIcon(context, icon);
        glyph.setPlain(!gradientIcon);
        int size = Ui.dp(context, compact ? 14 : 18);
        header.addView(glyph, new LinearLayout.LayoutParams(size, size));
        TextView title = Ui.text(context, heading, compact ? 13 : 18, Ui.TEXT, true);
        title.setPadding(Ui.dp(context, 8), 0, 0, 0);
        header.addView(title);
        panel.addView(header);
        LinearLayout body = new LinearLayout(context);
        body.setGravity(Gravity.CENTER_VERTICAL);
        panel.addView(body, Ui.margins(new LinearLayout.LayoutParams(-1, 0, 1), 0, Ui.dp(context, compact ? 4 : 8), 0, 0));
        return panel;
    }

    @Override void onShow() {
        for (java.util.Map.Entry<String, LinearLayout> entry : tiles.entrySet()) NavTiles.setSelected(entry.getValue(), false);
        refreshResume();
        if (!Session.isXtream()) {
            hero.setEmpty("Welcome to KnackeredTV", "Pick a section below to start watching.", true);
            fill(trendingBody, message("Movies are available with an Xtream login."));
            return;
        }
        if (Session.allMovies != null) {
            showMovies(Session.allMovies);
        } else if (!loading) {
            loading = true;
            featuredKey = null;
            hero.setEmpty("Welcome to KnackeredTV", "Loading featured titles…", false);
            Session.run(home, () -> Session.api().movies(null), list -> {
                loading = false;
                Session.allMovies = list;
                showMovies(list);
            }, error -> {
                loading = false;
                hero.setEmpty("Welcome to KnackeredTV", "Pick a section below to start watching.", true);
                fill(trendingBody, message("Could not load movies. " + error));
            });
        }
    }

    void setUpdateBadge(boolean available) {
        LinearLayout settings = tiles.get("settings");
        if (settings != null) NavTiles.setLabel(settings, available ? "Settings  ● Update" : "Settings");
    }

    private void showMovies(List<Media.Poster> movies) {
        List<Media.Poster> recent = new ArrayList<>();
        for (Media.Poster poster : movies) if (!poster.image.isEmpty()) recent.add(poster);
        Collections.sort(recent, (a, b) -> Long.compare(b.added, a.added));
        List<Media.Poster> featured = topRated(recent, 60, 5);
        List<Media.Poster> trending = topRated(recent, 150, 15);

        StringBuilder key = new StringBuilder();
        for (Media.Poster poster : featured) key.append(poster.id).append(',');
        if (!key.toString().equals(featuredKey)) {
            featuredKey = key.toString();
            if (featured.isEmpty()) hero.setEmpty("Welcome to KnackeredTV", "Pick a section below to start watching.", true);
            else hero.setSlides(featured);
        }
        fillTrending(trending);
    }

    private static List<Media.Poster> topRated(List<Media.Poster> recentFirst, int window, int count) {
        List<Media.Poster> pool = new ArrayList<>(recentFirst.subList(0, Math.min(window, recentFirst.size())));
        Collections.sort(pool, (a, b) -> Double.compare(b.rating, a.rating));
        return new ArrayList<>(pool.subList(0, Math.min(count, pool.size())));
    }

    private TextView message(String text) {
        TextView view = Ui.text(context, text, compact ? 12 : 14, Ui.MUTED, false);
        view.setGravity(Gravity.CENTER_VERTICAL);
        return view;
    }

    private void fill(LinearLayout body, View content) {
        body.removeAllViews();
        body.addView(content, new LinearLayout.LayoutParams(-2, -2));
    }

    private void fillTrending(List<Media.Poster> movies) {
        if (movies.isEmpty()) {
            fill(trendingBody, message("No movies to show yet."));
            return;
        }
        trendingBody.removeAllViews();
        HorizontalScrollView scroller = new HorizontalScrollView(context);
        scroller.setHorizontalScrollBarEnabled(false);
        LinearLayout strip = new LinearLayout(context);
        int height = Ui.dp(context, compact ? 112 : Math.max(150, Math.min(240, Math.round(Ui.heightDp(context) * 0.27f)))) - Ui.dp(context, compact ? 8 : 16) * 2 - Ui.dp(context, compact ? 26 : 34);
        int width = Math.round(height * 2f / 3f);
        int gap = Ui.dp(context, compact ? 6 : 10);
        for (Media.Poster poster : movies) {
            FrameLayout cell = new FrameLayout(context);
            cell.setBackgroundResource(R.drawable.bg_card);
            cell.setFocusable(true);
            cell.setClickable(true);
            cell.setContentDescription(poster.name);
            int inset = Ui.dp(context, 2);
            cell.setPadding(inset, inset, inset, inset);
            ImageView image = new ImageView(context);
            image.setScaleType(ImageView.ScaleType.CENTER_CROP);
            image.setBackgroundResource(R.drawable.bg_poster_placeholder);
            Ui.roundClip(image, 5);
            cell.addView(image, new FrameLayout.LayoutParams(-1, -1));
            Glide.with(image).load(poster.image).override(300, 450).centerCrop().into(image);
            cell.setOnClickListener(v -> home.openMovie(poster));
            strip.addView(cell, Ui.margins(new LinearLayout.LayoutParams(width, height), strip.getChildCount() == 0 ? 0 : gap, 0, 0, 0));
        }
        scroller.addView(strip);
        trendingBody.addView(scroller, new LinearLayout.LayoutParams(-1, -2));
    }

    private void refreshResume() {
        HistoryStore.Entry latest = null;
        for (String kind : new String[]{"movie", "episode"}) {
            for (HistoryStore.Entry entry : Session.history.list(kind)) {
                if (entry.resumable() && (latest == null || entry.updated > latest.updated)) latest = entry;
            }
        }
        if (latest == null) {
            fill(resumeBody, message("Nothing in progress yet. Start a movie or episode and it will show up here."));
            return;
        }
        resumeBody.removeAllViews();
        resumeBody.addView(resumeCard(latest), new LinearLayout.LayoutParams(-1, -2));
    }

    private View resumeCard(HistoryStore.Entry entry) {
        LinearLayout card = new LinearLayout(context);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setBackgroundResource(R.drawable.bg_card);
        card.setFocusable(true);
        card.setClickable(true);
        int pad = Ui.dp(context, 6);
        card.setPadding(pad, pad, pad, pad);

        int thumbWidth = Ui.dp(context, compact ? 92 : 170);
        ImageView thumb = new ImageView(context);
        thumb.setScaleType(ImageView.ScaleType.CENTER_CROP);
        thumb.setBackgroundResource(R.drawable.bg_poster_placeholder);
        Ui.roundClip(thumb, 5);
        card.addView(thumb, new LinearLayout.LayoutParams(thumbWidth, Math.round(thumbWidth * 9f / 16f)));
        if (!entry.image.isEmpty()) Glide.with(thumb).load(entry.image).override(400, 225).centerCrop().into(thumb);

        LinearLayout text = new LinearLayout(context);
        text.setOrientation(LinearLayout.VERTICAL);
        text.setPadding(Ui.dp(context, 10), 0, Ui.dp(context, 4), 0);
        TextView name = Ui.text(context, entry.title, compact ? 14 : 20, Ui.TEXT, true);
        name.setSingleLine(true);
        name.setEllipsize(android.text.TextUtils.TruncateAt.END);
        text.addView(name);
        String sub = entry.kind.equals("episode") ? String.format(java.util.Locale.US, "S%02d • E%02d", entry.season, entry.episode)
                : HistoryStore.formatTime(entry.position) + " / " + HistoryStore.formatTime(entry.duration);
        TextView meta = Ui.text(context, sub, compact ? 11 : 13, Ui.MUTED, false);
        meta.setPadding(0, Ui.dp(context, 2), 0, Ui.dp(context, compact ? 4 : 10));
        text.addView(meta);

        int percent = Math.round(entry.progress() * 100);
        TextView watched = Ui.text(context, percent + "% watched", compact ? 10 : 12, Ui.MUTED, false);
        watched.setGravity(Gravity.END);
        text.addView(watched);
        LinearLayout bar = new LinearLayout(context);
        bar.setBackgroundResource(R.drawable.bg_progress_track);
        View fill = new View(context);
        fill.setBackgroundResource(R.drawable.bg_progress_fill);
        bar.addView(fill, new LinearLayout.LayoutParams(0, -1, Math.max(0.01f, entry.progress())));
        bar.addView(new View(context), new LinearLayout.LayoutParams(0, -1, Math.max(0.01f, 1f - entry.progress())));
        text.addView(bar, Ui.margins(new LinearLayout.LayoutParams(-1, Ui.dp(context, 4)), 0, Ui.dp(context, 3), 0, 0));
        card.addView(text, new LinearLayout.LayoutParams(0, -2, 1));

        card.setOnClickListener(v -> {
            XtreamApi api = Session.api();
            boolean movie = entry.kind.equals("movie");
            String url = movie ? api.movieUrl(entry.id, entry.ext) : api.episodeUrl(entry.id, entry.ext);
            PlayerActivity.vod(context, entry.title, url, entry, entry.position);
        });
        return card;
    }
}
