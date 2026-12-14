import React from 'react';
import { HomeMovie } from './homeData';
interface TrendingPanelProps {
    movies: HomeMovie[];
    loading: boolean;
    onOpen: (movie: HomeMovie) => void;
}
export declare const TrendingPanel: ({ movies, loading, onOpen }: TrendingPanelProps) => React.JSX.Element;
export {};
//# sourceMappingURL=TrendingPanel.d.ts.map