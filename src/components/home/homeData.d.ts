import { HistoryRow } from '../../utils/vod';
export interface HomeMovie {
    id: string;
    name: string;
    poster: string;
    rating: number;
    added?: number;
    ext: string;
    categoryId?: string;
}
export declare const useMovieInfo: (profile: any, id?: string) => any;
export declare const useMovieInfos: (profile: any, ids: string[]) => Record<string, any>;
export declare const useHomeData: (profile: any, isPlaylist: boolean) => {
    loading: boolean;
    featured: HomeMovie[];
    trending: HomeMovie[];
    resumeRow: HistoryRow;
};
//# sourceMappingURL=homeData.d.ts.map