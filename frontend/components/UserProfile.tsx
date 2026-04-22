import * as React from "react";
import Header from "./Header";
import Footer from "./Footer";
import ThemeSwitcher from "./ThemeSwitcher";
import ShowUserTotalAssets from "./UserTotalAssets";
import Greeting from "./Greeting";
import styles from "../styles/userProfile.module.css"
import SearchPair from "./SearchPair";
import UserAssetsList from "./UserAssetsList";
import { useSearchParams } from "react-router-dom";
import BuyAssetPopUp from "./BuyAssetPopUp";
import { useState, useEffect } from "react";
import { usersAPI } from "../features/users/usersAPI";
import { setTotalUserAssets } from "../store/user-assets/user-assets";
import { setUserAssets, setError } from "../store/user-assets/user-assets";
import { useAppDispatch, useAppSelector } from "../hooks";
import { RootState } from "../store";
import { setPairs } from "../store/pairs/pairs";
import { pairsAPI } from "../features/pairs/pairsAPI";
import { PairCard } from "./PairCard";
import ChatComponent from "./ChatComponent";

export default function UserProfile() {
    const [searchParams] = useSearchParams();
    const [ selectedAsset, setSelectedAsset ] = useState<string | ''>('');
    const [ selectedPair, setSelectedPair ] = useState<number | null>(null);
    const [ isPopUpOpen, setIsPopUpOpen ] = useState(false) 
    const [ isBuyMode, setIsBuyMode ] = useState(false)
    const [ isSellMode, setIsSellMode ] = useState(false)
    const user_id = searchParams.get('user_id');
    const userIdNumber = user_id ? parseInt(user_id, 10) : 0;
    const { pairs, error } = useAppSelector((state: RootState) => state.pairs);
    const dispatch = useAppDispatch();
    const user = useAppSelector(state => state.loggedInUser);

    const handleBuyAsset = async (pairID: number, amount: number) => {
        try {const response = await usersAPI.authFetch(`/api/buy-asset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                pairID: pairID,
                amount: amount,
            })
        })
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Ошибка покупки');
        }
        const assetsListResponse = await usersAPI.getUserAssets();
        dispatch(setUserAssets(assetsListResponse.assets));
        const totalAssetsResponse = await usersAPI.getUserTotalAssets();
        dispatch(setTotalUserAssets(totalAssetsResponse.totalAssets));
            alert(`Успешно! Куплено ${amount} ${selectedAsset}`);
        } catch (err: any) {
            alert(`Ошибка: ${err.message}`);
            console.error('Error buying asset:', err);
        }
    }

    const handleSellAsset = async (pairID: number, amount: number) => {        
        try {const response = await usersAPI.authFetch(`/api/sell-asset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                pairID: pairID,
                amount: amount,
            })
        })
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Ошибка продажи');
        }
        const assetsListResponse = await usersAPI.getUserAssets();
        dispatch(setUserAssets(assetsListResponse.assets));
        const totalAssetsResponse = await usersAPI.getUserTotalAssets();
        dispatch(setTotalUserAssets(totalAssetsResponse.totalAssets));
            alert(`Успешно! Продано ${amount} ${selectedAsset}`);
        } catch (err: any) {
            alert(`Ошибка: ${err.message}`);
            console.error('Error selling asset:', err);
        }
    }

    const handleBuyPopUpForPair = (pairID: number) => {
        setSelectedPair(pairID);
        setIsPopUpOpen(true);
        setIsSellMode(false);
        setIsBuyMode(true);
    }

    const handleSellPopUpForPair = (pairID: number) => {
        setSelectedPair(pairID);
        setIsPopUpOpen(true);
        setIsBuyMode(false);
        setIsSellMode(true);
    }

    const handleBuyOpenPopup = (asset: string) => {
        setSelectedAsset(asset);
        setIsPopUpOpen(true);
        setIsSellMode(false);
        setIsBuyMode(true);
    };
    
    const handleSellOpenPopup = (asset: string) => {
        setSelectedAsset(asset);
        setIsPopUpOpen(true);
        setIsBuyMode(false);
        setIsSellMode(true);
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
    
    return (
        <React.Fragment>
            <Header>
                <ThemeSwitcher></ThemeSwitcher>
            </Header>
            <main className={styles.main}>
                <Greeting></Greeting>
                <ShowUserTotalAssets></ShowUserTotalAssets>
                <SearchPair children=
                    {(pair) => pair && (
                        <div className={styles.assetActions}>
                            <button
                                className={styles.buyAsset}
                                onClick={() => handleBuyPopUpForPair(pair.id)}
                            >
                                Купить
                            </button>
                            <button
                                className={styles.sellAsset}
                                onClick={() => handleSellPopUpForPair(pair.id)}
                            >
                                Продать
                            </button>
                        </div>
                    )}
                >
                </SearchPair>
                <div className={styles.pairsList}>
                                    <h3 className={styles.pairsListHeader}>Список торговых пар ({pairs.length})</h3>
                                    <div className={styles.scroll}>
                                        {pairs.map((pair) => (
                                            <PairCard 
                                                key={pair.id}
                                                id={pair.id} 
                                                pairname={`${pair.name}`}
                                                children=
                                                    {
                                                        <div className={styles.assetActions}>
                                                            <button
                                                                className={styles.buyAsset}
                                                                onClick={() => handleBuyPopUpForPair(pair.id)}
                                                            >
                                                                Купить
                                                            </button>
                                                            <button
                                                                className={styles.sellAsset}
                                                                onClick={() => handleSellPopUpForPair(pair.id)}
                                                            >
                                                                Продать
                                                            </button>
                                                        </div>
                                                    }
                                            />
                                        ))}
                                    </div>
                                </div>
                <UserAssetsList 
                    onBuyClick={(asset: string) => {handleBuyOpenPopup(asset)}}
                    onSellClick={(asset: string) => {handleSellOpenPopup(asset)}}
                ></UserAssetsList>
                <BuyAssetPopUp
                    asset={selectedAsset} 
                    pair={selectedPair}
                    isOpen={isPopUpOpen} 
                    onClose={() => {
                        setIsPopUpOpen(false);
                        setSelectedAsset('');
                    }}
                    onBuy={isBuyMode ? handleBuyAsset : null} 
                    onSell={isSellMode ? handleSellAsset : null}
                    >
                </BuyAssetPopUp>
                <ChatComponent></ChatComponent>
            </main>
            <Footer></Footer>
            </React.Fragment>
    );
}
