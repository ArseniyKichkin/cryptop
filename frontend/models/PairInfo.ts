import AssetInfo from "./AssetInfo";

export default interface PairInfo {
    id: number;
    name: string;
    first: AssetInfo;
    second: AssetInfo;
}