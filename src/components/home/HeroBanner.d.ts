import React from 'react';
import { HomeMovie } from './homeData';
interface HeroBannerProps {
    profile: any;
    slides: HomeMovie[];
    loading: boolean;
    onOpen: (movie: HomeMovie) => void;
    onWatchLive: () => void;
}
export declare const HeroBanner: ({ profile, slides, loading, onOpen, onWatchLive }: HeroBannerProps) => React.JSX.Element;
export {};
//# sourceMappingURL=HeroBanner.d.ts.map