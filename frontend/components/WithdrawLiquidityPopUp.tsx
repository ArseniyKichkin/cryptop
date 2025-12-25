import * as React from "react";
import { useState, useEffect } from "react";
import styles from "../styles/popUpWindow.module.css"
import PairInfo from "../models/PairInfo";

interface PairWithId extends PairInfo {
    id: number;
}

interface PopUpProps {
    pair: PairWithId | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (pairId: number, amounts: { first: number; second: number }) => void;
}


export default function WithdrawLiquidityPopUp ({ pair, isOpen, onClose, onSave}: PopUpProps) {
    const [firstAmount, setFirstAmount] = useState<string>('');
    const [secondAmount, setSecondAmount] = useState<string>('');

    useEffect(() => {
        if (!isOpen) {
            setFirstAmount('');
            setSecondAmount('');
        }
    }, [isOpen]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!pair) return;
        onSave(pair.id, {
            first: parseFloat(firstAmount) || 0,
            second: parseFloat(secondAmount) || 0
        });
        onClose();
    }

    if (!isOpen || !pair) return null;
    const [firstAsset, secondAsset] = pair.name.split('/');
    return (
        <div className={styles.popUpOverlay} onClick={onClose}>
            <div className={styles.popUpContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.popUpHeaderDiv}>
                    <h2 className={styles.popUpHeader}>Изъять активы из пары {pair.id} </h2>
                    <p className={styles.pairInfo}>
                        {pair.name}
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.inputSection}>
                        <label className={styles.label}>Изъять {firstAsset}:</label>
                        <input
                            type="number"
                            step="any"
                            min="0"
                            value={firstAmount}
                            placeholder="Введите количество"
                            onChange={(e) => setFirstAmount(e.target.value)}
                            ></input>
                    </div>

                    <div className={styles.inputSection}>
                        <label className={styles.label}>
                            Изъять {secondAsset}:
                        </label>
                        <input
                            type="number"
                            step="any"
                            min="0"
                            value={secondAmount}
                            onChange={(e) => setSecondAmount(e.target.value)}
                            placeholder="Введите количество"
                            ></input>
                    </div>

                    <div className={styles.popUpActions}>
                        <button type="button" onClick={onClose}>Отмена</button>
                        <button 
                            type="submit"
                            disabled={!firstAmount && !secondAmount}>Сохранить
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}