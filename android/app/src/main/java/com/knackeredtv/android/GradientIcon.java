package com.knackeredtv.android;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.Shader;
import android.widget.ImageView;

/** A white outline icon drawn with the blue to purple icon gradient from DESIGN.md; plain white when {@link #setPlain}. */
final class GradientIcon extends ImageView {
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private boolean plain;

    GradientIcon(Context c, int drawable) {
        super(c);
        setImageResource(drawable);
        setScaleType(ScaleType.FIT_CENTER);
        paint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_IN));
    }

    /** Active items sit on the primary gradient, so their icon is plain white. */
    void setPlain(boolean value) {
        if (plain != value) {
            plain = value;
            invalidate();
        }
    }

    @Override protected void onSizeChanged(int w, int h, int oldw, int oldh) {
        super.onSizeChanged(w, h, oldw, oldh);
        paint.setShader(new LinearGradient(0, 0, w, h, Ui.ICON_BLUE, Ui.ACCENT, Shader.TileMode.CLAMP));
    }

    @Override protected void onDraw(Canvas canvas) {
        if (plain) {
            super.onDraw(canvas);
            return;
        }
        int layer = canvas.saveLayer(0, 0, getWidth(), getHeight(), null);
        super.onDraw(canvas);
        canvas.drawRect(0, 0, getWidth(), getHeight(), paint);
        canvas.restoreToCount(layer);
    }
}
