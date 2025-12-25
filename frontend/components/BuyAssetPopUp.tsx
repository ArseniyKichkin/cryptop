import * as React from "react";
import { useState, useEffect } from "react";
import styles from "../styles/popUpWindow.module.css"
import PairInfo from "../models/PairInfo";
import { pairsAPI } from "../features/pairs/pairsAPI";


interface PopUpProps {
    asset: string | '';
    pair: number | null;
    isOpen: boolean;
    onClose: () => void;
    onBuy?: (pairID: number, amount: number) => void;
    onSell?: (pairID: number, amount: number) => void;
    children?: React.ReactNode;
}


export default function BuyAssetPopUp ({ asset, pair, isOpen, onClose, onBuy, onSell, children }: PopUpProps) {
    const [pairsByAsset, setPairsByAsset] = useState<PairInfo[]>(null);
    const [selectedPairId, setSelectedPairId] = useState<number | null>(null);
    const [selectedAssetToSpend, setSelectedAssetToSpend] = useState<string | ''>('')
    const [amount, setAmount] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [priceInfo, setPriceInfo] = useState<{ price: number; total: number } | null>(null);
    const [priceError, setPriceError] = useState<string | null>(null);

    useEffect(() => {
        const loadPairsByAsset = async () => {
            try {
                const response = await pairsAPI.getPairsByAsset(asset);
                setPairsByAsset(response.pairs);
                if (response.pairs.length > 0) {
                    setSelectedPairId(response.pairs[0].id);
                }
            } catch (err: any) {
                console.log(err);
            }
        };
        if (isOpen && asset) {
            loadPairsByAsset();
        }
        if (isOpen && pair) {
            setSelectedPairId(pair)
        }
        else {
            setPairsByAsset([]);
            setSelectedPairId(null);
            setAmount('');
            setPriceInfo(null);
        };
    }, [isOpen, asset]);

    useEffect(() => {
        const fetchPriceInfo = async () => {
            if (!selectedPairId || !amount || parseFloat(amount) <= 0) {
                setPriceInfo(null);
                setPriceError(null)
                return;
            }
            
            try {
                setIsLoading(true);
                var response
                if (onBuy) {
                    console.log("Buy Mode");
                    
                    response = await pairsAPI.getPrice(selectedPairId, parseFloat(amount));
                } else if (onSell) {
                    console.log("sell Mode");
                    response = await pairsAPI.getSellPrice(selectedPairId, parseFloat(amount))
                }
                setPriceInfo({
                    price: response.price,
                    total: response.total
                });
            } catch (err) {
                console.error('Error fetching sell price:', err);
                setPriceError(err.message);
                console.log(priceInfo);
                
            } finally {
                setIsLoading(false);
            }
        };
        
        const timeoutId = setTimeout(fetchPriceInfo, 300);
        console.log('price: ', selectedPairId);
        
        return () => clearTimeout(timeoutId);
    }, [selectedPairId, amount]);

    const handleBuy = () => {
        if (!selectedPairId || !amount || parseFloat(amount) <= 0) {
            alert('Выберите пару и введите количество');
            return;
        }
        
        onBuy(selectedPairId, parseFloat(amount));
        onClose();
    };

    const handleSell = () => {
        if (!selectedPairId || !amount || parseFloat(amount) <= 0) {
            alert('Пожалуйста, выберите пару и введите количество');
            return;
        }
        
        if (onSell) {
            onSell(selectedPairId, parseFloat(amount));
            onClose();
        }
    };


    if (!isOpen) return null;
    return (
        <div className={styles.popUpOverlay} onClick={onClose}>
            <div className={styles.popUpContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.popUpHeaderDiv}>
                    <h2 className={styles.popUpHeader}>
                        Купить/Продать {asset}
                    </h2>
                    <button className={styles.closeButton} onClick={onClose}>×</button>
                </div>

                <div className={styles.popUpBody}>
                    <div className={styles.section}>
                        {asset && <label className={styles.label}>Выберите торговую пару:</label>}
                        <div >
                            {asset && pairsByAsset.length === 0 ? (
                                <div className={styles.noPairs}>Нет доступных пар</div>
                            ) : (
                                pairsByAsset.map((pair) => (
                                    <div
                                        key={pair.id}
                                        className={`${styles.pairCard} ${
                                            selectedPairId === pair.id ? styles.selected : ''
                                        }`}
                                        onClick={() => {setSelectedPairId(pair.id); setSelectedAssetToSpend(pair.name.split("/")[1])}}
                                    >
                                        <div className={styles.pairName}>
                                            {pair.name}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Ввод количества */}
                    <div className={styles.section}>
                        <label className={styles.label}>
                            Количество {asset} для {onBuy ? 'покупки' : 'продажи'}:
                        </label>
                        <div className={styles.amountInput}>
                            <input
                                type="number"
                                step="any"
                                min="0"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="Введите количество"
                                className={styles.numberInput}
                            />
                            <span className={styles.assetSymbol}>{asset}</span>
                        </div>
                        
                        {priceInfo && (
                            <div className={styles.priceInfo}>
                                <div className={styles.priceRow}>
                                    <span className={styles.priceInfo}>Цена за единицу: </span>
                                    <span>{priceInfo.price} {selectedAssetToSpend}</span>
                                </div>
                                <div className={styles.priceRow}>
                                    <span className={styles.priceInfo}>{onBuy ? "Отдаете " : "Получаете "} </span>
                                    <span>{priceInfo.total} {selectedAssetToSpend}</span>
                                </div>
                            </div>
                        )}

                        {priceError && (
                            <div className={styles.priceInfo}>
                                <div className={styles.priceRow}>
                                    <span className={styles.priceInfo}>{priceError} </span>
                                </div>
                            </div>
                        )}
                        
                        {isLoading && (
                            <div className={styles.loading}>Расчет цены...</div>
                        )}
                    </div>

                    <div className={styles.actionButtons}>
                        {onBuy && (<button
                            className={styles.buyButton}
                            onClick={handleBuy}
                            disabled={!selectedPairId || !amount || isLoading}
                        >
                            Купить {amount || ''} {asset}
                        </button>)}
                        
                        {onSell && (
                            <button
                                className={styles.sellButton}
                                onClick={handleSell}
                                disabled={!selectedPairId || !amount || isLoading}
                            >
                                Продать {amount || ''} {asset}
                            </button>
                        )}
                        
                        <button
                            className={styles.cancelButton}
                            onClick={onClose}
                        >
                            Отмена
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}