import * as React from "react";
import Header from "./Header";
import Footer from "./Footer";
import ThemeSwitcher from "./ThemeSwitcher";
import { pairsAPI } from "../features/pairs/pairsAPI";
import styles from "../styles/liquidityProvider.module.css"
import SearchPair from "./SearchPair";
import { PairCard } from "./PairCard";
import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { setPairs, setError } from "../store/pairs/pairs";
import PairInfo from "../models/PairInfo";
import AddLiquidityPopUp from "./AddLiquidityPopUp";
import WithdrawLiquidityPopUp from "./WithdrawLiquidityPopUp";
import { useNavigate } from "react-router-dom";


export default function LiquidityProvider() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { pairs, error } = useAppSelector(rootState => rootState.pairs)
    const foundPair = useAppSelector(state => state.foundPair)
    const [ selectedPair, setSelectedPair ] = useState<PairInfo | null>(null);
    const [isFillUpPopupOpen, setIsFillUpPopupOpen] = useState(false);
    const [isWithdrawPopupOpen, setIsWithdrawPopupOpen] = useState(false);
    const handleFillupOpenPopup = (pair: PairInfo) => {
        setSelectedPair(pair);
        setIsFillUpPopupOpen(true);
    };
    const handleWithdrawOpenPopup = (pair: PairInfo) => {
        setSelectedPair(pair);
        setIsWithdrawPopupOpen(true);
    };
    const handleEdit = (pair: PairInfo) => {
        setSelectedPair(pair);
    };

    const handleSaveFillUp = async (pairId: number, amounts: { first: number; second: number }) => {
        try {
            console.log('Отправка на бекенд:', {
                pairId,
                firstAmount: amounts.first,
                secondAmount: amounts.second
            });

            await pairsAPI.updatePair(pairId, {
                first: { amount: amounts.first },
                second: { amount: amounts.second }
            });

            // Обновляем список пар
            const response = await pairsAPI.getPairs();
            dispatch(setPairs(response.pairs));
            
            // Закрываем попап
            setIsFillUpPopupOpen(false);
            setSelectedPair(null);

        } catch (error) {
            console.error('Failed to update pair:', error);
            dispatch(setError('Ошибка при обновлении пары'));
        };
    }

        const handleSaveWithdraw = async (pairId: number, amounts: { first: number; second: number }) => {
            try {
                console.log('Отправка на бекенд:', {
                    pairId,
                    firstAmount: amounts.first,
                    secondAmount: amounts.second
                });
    
                await pairsAPI.updatePair(pairId, {
                    first: { amount: -amounts.first },
                    second: { amount: -amounts.second }
                });
    
                const response = await pairsAPI.getPairs();
                dispatch(setPairs(response.pairs));
                
                setIsWithdrawPopupOpen(false);
                setSelectedPair(null);
    
            } catch (error) {
                console.error('Failed to update pair:', error);
                dispatch(setError('Ошибка при обновлении пары'));
            }
    };

    useEffect(() => {
        const loadPairs = async () => {
            try {
                const response = await pairsAPI.getPairs();
                console.log('pairs: ', response);
                dispatch(setPairs(response.pairs));
            } catch (err: any) {
                dispatch(setError(err.message));
            }
        };
        loadPairs();
        }, [dispatch]);
    
    if (error) return <div>Ошибка: {error}</div>;

    return (
       <React.Fragment>
            <Header>
                <ThemeSwitcher></ThemeSwitcher>
                <button className={styles.logout} onClick={() => {navigate("/")}}>Выйти</button>
            </Header>
                <main>

                    <SearchPair>
                        {(pair) => <div className={styles.pairButtons}>
                            <button 
                                onClick={() => handleFillupOpenPopup(foundPair)}
                                className={styles.fillUpAsset}
                            >
                                Пополнить
                            </button>
                            <button 
                                onClick={() => handleWithdrawOpenPopup(foundPair)}
                                className={styles.withdrawAsset}
                            >
                                Изъять
                            </button>
                        </div>}
                    </SearchPair>

                    <div className={styles.pairsList}>
                        <h3 className={styles.pairsListHeader}>Список торговых пар ({pairs.length})</h3>
                        <div className={styles.scroll}>
                            {pairs.map((pair: PairInfo) => (
                                <PairCard 
                                    key={pair.id}
                                    id={pair.id} 
                                    pairname={pair.name}
                                    children={
                                    <div className={styles.pairButtons}>
                                        <button 
                                            onClick={() => handleFillupOpenPopup(pair)}
                                            className={styles.fillUpAsset}
                                        >
                                            Пополнить
                                        </button>
                                        <button 
                                            onClick={() => handleWithdrawOpenPopup(pair)}
                                            className={styles.withdrawAsset}
                                        >
                                            Изъять
                                        </button>
                                    </div>
                                    }
                                />
                            ))}
                        </div>
                    </div>
                </main>
            <Footer></Footer>
            <AddLiquidityPopUp
                pair={selectedPair}
                isOpen={isFillUpPopupOpen}
                onClose={() => {
                    setIsFillUpPopupOpen(false);
                    setSelectedPair(null);
                }}
                onSave={handleSaveFillUp}
            />
            <WithdrawLiquidityPopUp
                pair={selectedPair}
                isOpen={isWithdrawPopupOpen}
                onClose={() => {
                    setIsWithdrawPopupOpen(false);
                    setSelectedPair(null);
                }}
                onSave={handleSaveWithdraw}
            />

       </React.Fragment>
    );
}
