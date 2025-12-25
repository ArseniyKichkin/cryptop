import * as React from "react";
import { useEffect, useState } from "react";
import AssetInfo from "../models/AssetInfo";
import styles from "../styles/userProfile.module.css"

interface AssetStringProps {
    assetName: string;
    assetAmount: number;
    children?: React.ReactNode;
    onBuyClick: () => void;
    onSellClick: () => void;
}

export default function AssetString({ assetName, assetAmount, children, onBuyClick, onSellClick }: AssetStringProps) {
    const [assetInfo, setAssetInfo] = useState<AssetInfo | null>(null);
    const [error] = React.useState<string | null>(null);

    useEffect(() => {
        const assetInfo: AssetInfo = {
            name: assetName,
            amount: assetAmount
        };
        setAssetInfo(assetInfo);
    }, [assetName, assetAmount]);

    if (error) return <span className={styles.assetString}>Ошибка: {error}</span>;
    if (!assetInfo) return <div className={styles.assetString}>Загрузка...</div>;

    return (
        <div className={styles.assetString}>
            <div className={styles.assetInfo}>
                <span className={styles.assetName}>{assetInfo.name}</span>
                <span className={styles.assetAmount}>{assetInfo.amount.toFixed(4)}</span>
            </div>
            <div className={styles.assetActions}>
                <button 
                    className={styles.buyAsset}
                    onClick={onBuyClick}
                >
                    Купить
                </button>
                <button 
                    className={styles.sellAsset}
                    onClick={onSellClick}
                >
                    Продать
                </button>
            </div>
        </div>
    );
}