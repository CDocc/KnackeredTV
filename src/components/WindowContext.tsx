import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type DoubleClickAction = 'fill' | 'fullscreen';

const DOUBLE_CLICK_KEY = 'knackeredtv.videoDoubleClick';

export interface WindowApi {
  maximized: boolean;
  // Real Windows full screen (the window itself)
  fullscreen: boolean;
  // A player is covering the whole window, including where the top bar sits
  filled: boolean;
  // A full-size player is open (not the mini player)
  watching: boolean;
  // A video covers the whole window, including where the top bar sits: filled, or full screen while watching
  covered: boolean;
  doubleClickAction: DoubleClickAction;
  setDoubleClickAction: (action: DoubleClickAction) => void;
  minimize: () => void;
  toggleMaximize: () => void;
  close: () => void;
  setFilled: (value: boolean) => void;
  setWatching: (value: boolean) => void;
  toggleFilled: () => void;
  setFullscreen: (value: boolean) => void;
  toggleFullscreen: () => void;
  // What double-clicking the video does, per the Settings option
  videoDoubleClick: () => void;
}

const noop = () => {};

export const WindowContext = createContext<WindowApi>({
  maximized: false,
  fullscreen: false,
  filled: false,
  watching: false,
  covered: false,
  doubleClickAction: 'fill',
  setDoubleClickAction: noop,
  minimize: noop,
  toggleMaximize: noop,
  close: noop,
  setFilled: noop,
  setWatching: noop,
  toggleFilled: noop,
  setFullscreen: noop,
  toggleFullscreen: noop,
  videoDoubleClick: noop,
});

export const useWindow = () => useContext(WindowContext);

const loadAction = (): DoubleClickAction =>
  localStorage.getItem(DOUBLE_CLICK_KEY) === 'fullscreen' ? 'fullscreen' : 'fill';

// Owns the window state for the app; the provider value comes from App
export const useWindowController = (): WindowApi => {
  const [state, setState] = useState({ maximized: false, fullscreen: false });
  const [filled, setFilledState] = useState(false);
  const [watching, setWatching] = useState(false);
  const [doubleClickAction, setAction] = useState<DoubleClickAction>(loadAction);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const ipc = window.electron.ipcRenderer;
    ipc.invoke('window-get-state').then((s: any) => s && setState(s));
    ipc.on('window-state', (s: any) => setState(s));

    // F11 toggles full screen anywhere; Esc leaves it when no player is focused to handle it
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'F11') {
        e.preventDefault();
        ipc.send('window-set-fullscreen', !stateRef.current.fullscreen);
      } else if (e.code === 'Escape' && stateRef.current.fullscreen) {
        ipc.send('window-set-fullscreen', false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return useMemo<WindowApi>(() => {
    const ipc = window.electron.ipcRenderer;
    const setFullscreen = (value: boolean) => ipc.send('window-set-fullscreen', value);
    return {
      ...state,
      filled,
      watching,
      covered: watching && (filled || state.fullscreen),
      doubleClickAction,
      setDoubleClickAction: (action) => {
        localStorage.setItem(DOUBLE_CLICK_KEY, action);
        setAction(action);
      },
      minimize: () => ipc.send('window-minimize'),
      toggleMaximize: () => ipc.send('window-toggle-maximize'),
      close: () => ipc.send('window-close'),
      setFilled: setFilledState,
      setWatching,
      toggleFilled: () => setFilledState((v) => !v),
      setFullscreen,
      toggleFullscreen: () => setFullscreen(!state.fullscreen),
      videoDoubleClick: () => {
        if (doubleClickAction === 'fullscreen') setFullscreen(!state.fullscreen);
        else setFilledState((v) => !v);
      },
    };
  }, [state, filled, watching, doubleClickAction]);
};
