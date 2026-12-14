package com.knackeredtv.android;

import android.content.Context;
import android.text.TextUtils;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;

/** The Home screen's tile row and the compact version used in the top bar (same pages, same icons). */
final class NavTiles {
    static final class Item {
        final String id, label;
        final int icon;

        Item(String id, int icon, String label) { this.id = id; this.icon = icon; this.label = label; }
    }

    private NavTiles() {}

    /** Playlist profiles have no Movies or Series. */
    static List<Item> items(boolean includeHome) {
        List<Item> items = new ArrayList<>();
        if (includeHome) items.add(new Item("home", R.drawable.ic_home, "Home"));
        items.add(new Item("live", R.drawable.ic_tv, "Live"));
        if (Session.isXtream()) {
            items.add(new Item("movies", R.drawable.ic_film, "Movies"));
            items.add(new Item("series", R.drawable.ic_clapperboard, "Series"));
        }
        items.add(new Item("favorites", R.drawable.ic_star, "Favorites"));
        items.add(new Item("search", R.drawable.ic_search, "Search"));
        items.add(new Item("settings", R.drawable.ic_settings, "Settings"));
        return items;
    }

    /** A tile with the icon as child 0 and the label as child 1. */
    static LinearLayout tile(Context c, Item item, boolean large, boolean showLabel, Runnable click) {
        LinearLayout tile = new LinearLayout(c);
        tile.setGravity(Gravity.CENTER);
        tile.setBackgroundResource(R.drawable.bg_nav_item);
        tile.setFocusable(true);
        tile.setClickable(true);
        tile.setContentDescription(item.label);
        int h = Ui.dp(c, large ? 8 : 6), w = Ui.dp(c, large ? 10 : 10);
        tile.setPadding(w, h, w, h);

        int iconSize = Ui.dp(c, large ? (Ui.compact(c) ? 22 : 28) : 20);
        tile.addView(new GradientIcon(c, item.icon), new LinearLayout.LayoutParams(iconSize, iconSize));

        TextView label = Ui.text(c, item.label, large ? (Ui.compact(c) ? 14 : 19) : 14, Ui.TEXT, false);
        label.setTypeface(Ui.fontMedium(c));
        label.setSingleLine(true);
        label.setEllipsize(TextUtils.TruncateAt.END);
        label.setPadding(Ui.dp(c, 8), 0, 0, 0);
        label.setVisibility(showLabel ? android.view.View.VISIBLE : android.view.View.GONE);
        tile.addView(label);

        tile.setOnClickListener(v -> click.run());
        return tile;
    }

    static void setSelected(LinearLayout tile, boolean on) {
        tile.setSelected(on);
        ((GradientIcon) tile.getChildAt(0)).setPlain(on);
        ((TextView) tile.getChildAt(1)).setTextColor(on ? Ui.WHITE : Ui.TEXT);
    }

    static void setLabel(LinearLayout tile, String text) {
        ((TextView) tile.getChildAt(1)).setText(text);
    }
}
