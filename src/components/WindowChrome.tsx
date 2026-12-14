import React, { useEffect, useRef, useState } from 'react';
import { Copy, Minus, Square, X } from 'lucide-react';
import { useWindow } from './WindowContext';

// True while the pointer is within `threshold` px of the top of the window. It stays true until the
// pointer moves below `keepBelow()` px (the height of whatever it revealed), so the revealed bar doesn't flicker.
// Only mouse movement is used: a drag area (the revealed bar) makes the page report the pointer as
// having left, which would hide the bar again.
export const useNearTop = (threshold: number, keepBelow: () => number) => {
  const [near, setNear] = useState(false);
  const nearRef = useRef(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const next = e.clientY <= (nearRef.current ? Math.max(threshold, keepBelow()) : threshold);
      if (next !== nearRef.current) {
        nearRef.current = next;
        setNear(next);
      }
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [threshold]);

  return near;
};

const controlClass =
  'app-no-drag w-11 h-9 flex items-center justify-center rounded-tv-btn text-tv-text transition-colors';

// Minimise, maximise/restore and close; they fade in when the pointer is near the top of the window
export const WindowControls = ({ visible }: { visible: boolean }) => {
  const win = useWindow();
  return (
    <div className={`flex items-center gap-1 shrink-0 transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <button onClick={win.minimize} title="Minimise" aria-label="Minimise" className={`${controlClass} hover:bg-tv-pill`}>
        <Minus size={18} />
      </button>
      <button
        onClick={win.toggleMaximize}
        title={win.maximized || win.fullscreen ? 'Restore' : 'Maximise'}
        aria-label={win.maximized || win.fullscreen ? 'Restore' : 'Maximise'}
        className={`${controlClass} hover:bg-tv-pill`}
      >
        {win.maximized || win.fullscreen ? <Copy size={15} /> : <Square size={15} />}
      </button>
      <button onClick={win.close} title="Close" aria-label="Close" className={`${controlClass} hover:bg-red-500/80`}>
        <X size={19} />
      </button>
    </div>
  );
};

// Wraps the top bar. Normally it sits in the layout; while a video covers the window it becomes
// an overlay that slides down when the pointer touches the top edge.
export const TopBarShell = ({ render }: { render: (controlsVisible: boolean) => React.ReactNode }) => {
  const { covered } = useWindow();
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearTop(40, () => ref.current?.offsetHeight ?? 64);

  return (
    <div
      ref={ref}
      className={
        covered
          ? `fixed top-0 inset-x-0 z-[80] shadow-2xl transition-transform duration-200 ${near ? 'translate-y-0' : '-translate-y-full pointer-events-none'}`
          : 'relative'
      }
    >
      {render(near)}
    </div>
  );
};

// Home has no top bar, so a thin strip with the window buttons appears at the top edge instead
export const HomeWindowStrip = () => {
  const near = useNearTop(36, () => 40);
  return (
    <div
      className={`fixed top-0 inset-x-0 h-10 z-[75] flex items-center justify-end px-3 transition-opacity duration-200 ${
        near ? 'opacity-100 app-drag bg-tv-bg/70' : 'opacity-0 pointer-events-none'
      }`}
    >
      <WindowControls visible={near} />
    </div>
  );
};
