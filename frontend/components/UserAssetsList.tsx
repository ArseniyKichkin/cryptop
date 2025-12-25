import * as React from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUserAssets, setError } from "../store/user-assets/user-assets";
import { RootState } from "../store";
import { usersAPI } from "../features/users/usersAPI";
import AssetString from "./AssetString";
import styles from "../styles/userProfile.module.css"

interface UserAssetsListProps {
    children?: React.ReactNode;
    onBuyClick: (aset: string) => void;
    onSellClick: (asset: string) => void;
}

const UserAssetsList: React.FC<UserAssetsListProps> = ({ children, onBuyClick, onSellClick }) => { 
    const dispatch = useDispatch();
    const { userAssets, error } = useSelector((state: RootState) => state.userAssets);
    
    useEffect(() => {
        const loadUserAssets = async () => {
            try {
                const response = await usersAPI.getUserAssets();
                console.log('userAssets: ', response);
                dispatch(setUserAssets(response.assets));
            } catch (err: any) {
                dispatch(setError(err.message));
            }
        };
        loadUserAssets();
    }, [dispatch]);

    if (error) return <div>Ошибка: {error}</div>;

    const pairsContent = (
        <div className="pairs-list">
            <h3 className={styles.assetsListHeader}>
    {userAssets && userAssets.length > 0
        ? `Ваши активы (${userAssets.length})`
        : `У вас нет активов`}
</h3>
            <div className={styles.scroll}>
                {userAssets && userAssets.map((asset) => (
                    <AssetString 
                        assetName={asset.name} 
                        assetAmount={asset.amount}
                        onBuyClick={() => {onBuyClick(asset.name)}}
                        onSellClick={() => {onSellClick(asset.name)}}
                    />
                ))}
            </div>
        </div>
    );

    return pairsContent;
};

export default UserAssetsList;