package com.knackeredtv.android;

import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextClock;
import android.widget.TextView;
import com.bumptech.glide.Glide;
import com.bumptech.glide.load.resource.drawable.DrawableTransitionOptions;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** The Home screen's featured-movie banner: backdrop, clock, title block and rotating pagination dots. */
final class HeroBanner extends FrameLayout {
    private static final long ROTATE_MS = 8000;

    private final HomeActivity home;
    private final boolean compact;
    private final ImageView backdrop;
    private final LinearLayout info, dots;
    private final TextView title, meta, plot, ratingValue;
    private final LinearLayout rating;
    private final LinearLayout buttons;
    private final TextView watchLive;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Map<String, Media.MovieInfo> infos = new HashMap<>();
    private List<Media.Poster> slides = new ArrayList<>();
    private int shown = -1;
    private int generation;
    private final Runnable rotate = this::next;

    HeroBanner(HomeActivity home) {
        super(home);
        this.home = home;
        compact = Ui.compact(home);
        setBackgroundResource(R.drawable.bg_glass_panel);
        Ui.roundClip(this, 12);

        backdrop = new ImageView(home);
        backdrop.setScaleType(ImageView.ScaleType.CENTER_CROP);
        addView(backdrop, new LayoutParams(-1, -1));

        View left = new View(home);
        left.setBackground(new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, new int[]{0xD9000000, 0x99000000, 0x00000000, 0x00000000}));
        addView(left, new LayoutParams(-1, -1));
        View bottom = new View(home);
        bottom.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[]{0x00000000, 0x00000000, 0xE6000000}));
        addView(bottom, new LayoutParams(-1, -1));

        int pad = Ui.dp(home, compact ? 14 : 28);
        android.widget.ImageView logo = new ImageView(home);
        logo.setImageResource(R.drawable.kn_logo);
        logo.setAdjustViewBounds(true);
        addView(logo, new LayoutParams(Ui.dp(home, compact ? 70 : 130), Ui.dp(home, compact ? 40 : 76), Gravity.TOP | Gravity.START));
        ((LayoutParams) logo.getLayoutParams()).setMargins(pad, pad / 2, 0, 0);

        addView(clock(pad), new LayoutParams(-2, -2, Gravity.TOP | Gravity.END));

        info = new LinearLayout(home);
        info.setOrientation(LinearLayout.VERTICAL);
        title = Ui.text(home, "", compact ? 20 : 34, Ui.TEXT, true);
        title.setMaxLines(2);
        title.setEllipsize(TextUtils.TruncateAt.END);
        info.addView(title);
        meta = Ui.text(home, "", compact ? 12 : 16, Ui.MUTED, false);
        meta.setPadding(0, Ui.dp(home, 2), 0, 0);
        info.addView(meta);

        rating = new LinearLayout(home);
        rating.setGravity(Gravity.CENTER_VERTICAL);
        rating.setBackgroundResource(R.drawable.bg_pill);
        rating.setPadding(Ui.dp(home, 10), Ui.dp(home, 3), Ui.dp(home, 10), Ui.dp(home, 3));
        rating.addView(Ui.text(home, "★ ", compact ? 12 : 14, Ui.YELLOW, true));
        ratingValue = Ui.text(home, "", compact ? 12 : 14, Ui.TEXT, true);
        rating.addView(ratingValue);
        rating.addView(Ui.text(home, "/10", compact ? 11 : 13, Ui.MUTED, false));
        info.addView(rating, Ui.margins(new LinearLayout.LayoutParams(-2, -2), 0, Ui.dp(home, compact ? 4 : 10), 0, 0));

        plot = Ui.text(home, "", compact ? 11 : 15, Ui.MUTED, false);
        plot.setMaxLines(compact ? 2 : 3);
        plot.setEllipsize(TextUtils.TruncateAt.END);
        plot.setPadding(0, Ui.dp(home, compact ? 4 : 10), 0, 0);
        info.addView(plot);

        buttons = new LinearLayout(home);
        TextView watch = withIcon(Ui.primaryButton(home, "Watch Now", this::openCurrent), R.drawable.ic_play);
        TextView more = withIcon(Ui.glassButton(home, "More Info", this::openCurrent), R.drawable.ic_info);
        buttons.addView(watch);
        buttons.addView(more, Ui.margins(new LinearLayout.LayoutParams(-2, -2), Ui.dp(home, 10), 0, 0, 0));
        info.addView(buttons, Ui.margins(new LinearLayout.LayoutParams(-2, -2), 0, Ui.dp(home, compact ? 6 : 14), 0, 0));

        watchLive = withIcon(Ui.primaryButton(home, "Watch Live TV", () -> home.select("live")), R.drawable.ic_play);
        watchLive.setVisibility(GONE);
        info.addView(watchLive, Ui.margins(new LinearLayout.LayoutParams(-2, -2), 0, Ui.dp(home, 12), 0, 0));

        LayoutParams infoParams = new LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.START);
        infoParams.setMargins(pad, 0, 0, Ui.dp(home, compact ? 18 : 34));
        infoParams.width = Math.min(Ui.dp(home, 560), Math.round(Ui.widthDp(home) * 0.55f * home.getResources().getDisplayMetrics().density));
        addView(info, infoParams);

        dots = new LinearLayout(home);
        dots.setGravity(Gravity.CENTER);
        addView(dots, new LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL));
        ((LayoutParams) dots.getLayoutParams()).bottomMargin = Ui.dp(home, 8);

        setSlides(new ArrayList<>());
    }

    private View clock(int pad) {
        LinearLayout column = new LinearLayout(home);
        column.setOrientation(LinearLayout.VERTICAL);
        column.setGravity(Gravity.END);
        column.setPadding(0, pad / 2, pad, 0);

        LinearLayout time = new LinearLayout(home);
        time.setGravity(Gravity.END | Gravity.BOTTOM);
        TextClock hours = new TextClock(home);
        hours.setFormat12Hour("h:mm");
        hours.setFormat24Hour("HH:mm");
        hours.setTextColor(Ui.TEXT);
        hours.setTextSize(android.util.TypedValue.COMPLEX_UNIT_SP, compact ? 22 : 38);
        hours.setTypeface(Ui.font(home, true));
        time.addView(hours);
        TextClock period = new TextClock(home);
        period.setFormat12Hour(" a");
        period.setFormat24Hour("");
        period.setTextColor(Ui.MUTED);
        period.setTextSize(android.util.TypedValue.COMPLEX_UNIT_SP, compact ? 11 : 16);
        period.setTypeface(Ui.fontMedium(home));
        time.addView(period);
        column.addView(time);

        TextClock date = new TextClock(home);
        date.setFormat12Hour("d MMM yyyy");
        date.setFormat24Hour("d MMM yyyy");
        date.setTextColor(Ui.MUTED);
        date.setTextSize(android.util.TypedValue.COMPLEX_UNIT_SP, compact ? 11 : 18);
        date.setTypeface(Ui.font(home, false));
        date.setGravity(Gravity.END);
        column.addView(date);
        return column;
    }

    private TextView withIcon(TextView button, int icon) {
        Drawable drawable = getResources().getDrawable(icon, getContext().getTheme()).mutate();
        int size = Ui.dp(home, 16);
        drawable.setBounds(0, 0, size, size);
        button.setCompoundDrawablesRelative(drawable, null, null, null);
        button.setCompoundDrawablePadding(Ui.dp(home, 8));
        return button;
    }

    /** Replaces the featured titles and loads each one's details before it is shown. */
    void setSlides(List<Media.Poster> list) {
        generation++;
        handler.removeCallbacks(rotate);
        slides = list;
        shown = -1;
        info.setVisibility(list.isEmpty() ? GONE : VISIBLE);
        buttons.setVisibility(VISIBLE);
        watchLive.setVisibility(GONE);
        rebuildDots();
        if (!list.isEmpty()) loadInfo(0, generation);
    }

    /** Shown when there are no movies (playlist profiles, or the list could not load). */
    void setEmpty(String heading, String note, boolean offerLive) {
        setSlides(new ArrayList<>());
        info.setVisibility(VISIBLE);
        title.setText(heading);
        meta.setText(note);
        rating.setVisibility(GONE);
        plot.setVisibility(GONE);
        buttons.setVisibility(GONE);
        watchLive.setVisibility(offerLive ? VISIBLE : GONE);
        backdrop.setImageDrawable(null);
    }

    private void loadInfo(int index, int mine) {
        if (index >= slides.size() || mine != generation) return;
        Media.Poster poster = slides.get(index);
        if (infos.containsKey(poster.id)) {
            ready(index, mine);
            return;
        }
        Session.run(home, () -> Session.api().movieInfo(poster.id), result -> {
            infos.put(poster.id, result);
            ready(index, mine);
        }, error -> {
            infos.put(poster.id, new Media.MovieInfo());
            ready(index, mine);
        });
    }

    private void ready(int index, int mine) {
        if (mine != generation) return;
        if (shown < 0) show(index);
        loadInfo(index + 1, mine);
    }

    private void show(int index) {
        if (index < 0 || index >= slides.size()) return;
        Media.Poster poster = slides.get(index);
        Media.MovieInfo details = infos.get(poster.id);
        if (details == null) return;
        boolean first = shown < 0;
        shown = index;
        rebuildDots();

        String genre = details.genre.split("[,/]")[0].trim();
        String year = details.year.length() >= 4 ? details.year.substring(0, 4) : "";
        StringBuilder line = new StringBuilder();
        for (String part : new String[]{genre, year, "Movie"}) {
            if (part.isEmpty()) continue;
            if (line.length() > 0) line.append("  •  ");
            line.append(part);
        }
        double score = details.rating > 0 ? details.rating : poster.rating;

        Runnable apply = () -> {
            title.setText(poster.name);
            meta.setText(line);
            rating.setVisibility(score > 0 ? VISIBLE : GONE);
            ratingValue.setText(String.format(java.util.Locale.US, "%.1f", score));
            plot.setVisibility(details.plot.isEmpty() ? GONE : VISIBLE);
            plot.setText(details.plot);
            info.animate().alpha(1f).setDuration(450).start();
        };
        String image = !details.backdrop.isEmpty() ? details.backdrop : !details.poster.isEmpty() ? details.poster : poster.image;
        if (image.isEmpty()) backdrop.setImageDrawable(null);
        else Glide.with(backdrop).load(image).centerCrop().transition(DrawableTransitionOptions.withCrossFade(900)).into(backdrop);

        if (first) {
            info.setAlpha(1f);
            apply.run();
        } else {
            // Old text fades out first, then the new text fades in, so the two never overlap
            info.animate().alpha(0f).setDuration(300).withEndAction(apply).start();
        }
        handler.removeCallbacks(rotate);
        if (slides.size() > 1) handler.postDelayed(rotate, ROTATE_MS);
    }

    private void next() {
        if (slides.size() < 2 || !isShown()) {
            if (slides.size() > 1) handler.postDelayed(rotate, ROTATE_MS);
            return;
        }
        int target = (shown + 1) % slides.size();
        if (infos.containsKey(slides.get(target).id)) show(target);
        else handler.postDelayed(rotate, 1000);
    }

    private void openCurrent() {
        if (shown >= 0 && shown < slides.size()) home.openMovie(slides.get(shown));
    }

    private void rebuildDots() {
        dots.removeAllViews();
        if (slides.size() < 2) return;
        for (int i = 0; i < slides.size(); i++) {
            View dot = new View(home);
            dot.setBackgroundResource(i == shown ? R.drawable.bg_dot_active : R.drawable.bg_dot);
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(Ui.dp(home, i == shown ? 20 : 6), Ui.dp(home, 6));
            params.setMargins(Ui.dp(home, 3), 0, Ui.dp(home, 3), 0);
            dots.addView(dot, params);
            final int index = i;
            dot.setOnClickListener(v -> {
                if (infos.containsKey(slides.get(index).id)) show(index);
            });
        }
    }

    @Override protected void onDetachedFromWindow() {
        handler.removeCallbacks(rotate);
        super.onDetachedFromWindow();
    }

    @Override protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        if (slides.size() > 1 && shown >= 0) {
            handler.removeCallbacks(rotate);
            handler.postDelayed(rotate, ROTATE_MS);
        }
    }
}
