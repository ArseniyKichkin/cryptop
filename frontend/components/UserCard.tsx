import * as React from "react";
import styles from "../styles/userCard.module.css"
import { onDelete } from "../services/handleDeleteUser";
import { useAppDispatch } from "../hooks";
import { useEffect, useState } from "react";
import { setFoundUser } from "../store/foundUser/foundUser";
import { usersAPI } from "../features/users/usersAPI";

interface UserCardProps {
    id: number;
    username: string;
    login: string;
    role: string;
    onUserDeleted?: (deletedUserId: number) => void;
    children?: React.ReactNode;
}

export const UserCard: React.FC<UserCardProps> = ({ id, username, login, role, onUserDeleted, children }) => {
    const { handleDelete } = onDelete();
    const dispatch = useAppDispatch();
    const [ userTotalAssets, setUserTotalAssets ] = useState<number | null>(null);

    useEffect(() => {
        async function fetchTotalAssets() {
            const response = await usersAPI.getUserTotalAssetsByAdmin(id)
            setUserTotalAssets(response.totalAssets)
        }
        fetchTotalAssets();
    }, [id])

    const handleDeleteClick = async () => {
        try {
            await handleDelete(id);
            onUserDeleted?.(id);
            dispatch(setFoundUser({
                foundUser: {
                    id: null,
                }
            }))
        } catch (error) {
            console.error("Ошибка при удалении:", error);
        }
    };

    return (
        <div className={styles.userItem}>
            <div className={styles.userAvatar}>
                {role === "admin" ? "👑" : "👤"}
            </div>
            
            <div className={styles.userInfo}>
                <div className={styles.userMainInfo}>
                    <span className={styles.userName}>{username}</span>
                    <span className={styles.userId}>ID: {id}</span>
                    <span className={`${styles.userRole} ${styles[role]}`}>
                        {role === "admin" ? "Админ" : "Пользователь"}
                    </span>
                </div>
                
                <div className={styles.userDetails}>
                    <div className={styles.userLogin}>
                        Логин: {login}
                    </div>
                    {userTotalAssets !== null && (
                        <div className={styles.userAssets}>
                            {userTotalAssets.toFixed(2)} USDT
                        </div>
                    )}
                </div>
            </div>
            
            <button 
                type="button"
                className={styles.deleteBtn}
                onClick={handleDeleteClick}
                disabled={role === "admin"}
                title={role === "admin" ? "Нельзя удалить администратора" : "Удалить"}
            >
                ❌
            </button>
            
            {children}
        </div>
    )
}