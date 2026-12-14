import React from 'react';
import { HistoryRow } from '../../utils/vod';
interface ContinueWatchingPanelProps {
    profile: any;
    row: HistoryRow | null;
    loading: boolean;
    onResume: (row: HistoryRow) => void;
}
export declare const ContinueWatchingPanel: ({ profile, row, loading, onResume }: ContinueWatchingPanelProps) => React.JSX.Element;
export {};
//# sourceMappingURL=ContinueWatchingPanel.d.ts.map