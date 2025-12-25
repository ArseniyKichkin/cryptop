import PairInfo from "./PairInfo";

export interface Pair {
    id:   number;
    name: string;
}

export interface PairsResponse {
    pairs: PairInfo[];
    total: number;
}