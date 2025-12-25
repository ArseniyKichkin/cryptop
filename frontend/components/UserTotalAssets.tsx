import * as React from "react";
import { useEffect } from "react";
import { usersAPI } from "../features/users/usersAPI";
import styles from "../styles/userProfile.module.css";
import { setTotalUserAssets } from "../store/user-assets/user-assets";
import { useAppDispatch, useAppSelector } from "../hooks";
import { RootState } from "../store";



export default function UserTotalAssets() {
    const dispatch = useAppDispatch(); 
    const totalUserAssets = useAppSelector((state: RootState) => state.userAssets.totalUserAssets)
    const [error, setError] = React.useState<string | null>(null);
    
    useEffect(() => {
    async function loadAssets() {
        try {
            const data = await usersAPI.getUserTotalAssets();
            dispatch(setTotalUserAssets(data.totalAssets));
        } catch (err: any) {
            setError(err.message);
        }
    }

     loadAssets();
    }, [dispatch]);

    if (error) return <span className="show-user-total-assets">Ошибка: {error}</span>;

    return (
        <span className={styles.showUserTotalAssets}>Всего: {totalUserAssets} USDT</span>
    )
}