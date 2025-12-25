import * as React from "react";
import { useState, useEffect } from "react";
import { User } from "../models/User";
import styles from "../styles/popUpWindow.module.css"

interface EditUserProps {
    user: User | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (userData: Partial<User>) => void;
}

export default function EditUser ({user, isOpen, onClose, onSave}: EditUserProps) {
    const [formData, setFormData] = useState<Partial<User>>({});
    useEffect(() => {
        if (user) {
            setFormData(user)
        }
    }, [user]);
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    }
    if (!isOpen) {return null;}

    return (
        <div className={styles.popUpOverlay} onClick={onClose}>
            <div className={styles.popUpContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.popUpHeaderDiv}>
                    <h2 className={styles.popUpHeader}>Редактировать пользователя</h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.inputSection}>
                        <label className={styles.label}>Имя пользователя:</label>
                        <input
                            type="text"
                            value={formData.username || ''}
                            onChange={(e) => setFormData({...formData, username: e.target.value})}
                            ></input>
                    </div>

                    <div className={styles.inputSection}>
                        <label className={styles.label}>Логин:</label>
                        <input
                            type="text"
                            value={formData.login || ''}
                            onChange={(e) => setFormData({...formData, login: e.target.value})}
                            ></input>
                    </div>

                    <div className={styles.popUpActions}>
                        <button type="button" onClick={onClose}>Отмена</button>
                        <button type="submit">Сохранить</button>
                    </div>
                </form>
            </div>
        </div>
    )
}