import * as React from "react";
import styles from "../styles/forbidden.module.css"
import { useAppSelector } from "../hooks";
import { useNavigate } from "react-router-dom";

export default function Forbidden() {
    const navigate = useNavigate();
    const theme = useAppSelector((state) => state.currentTheme.theme);
    const primaryColor = theme === 'light' ? '#ffffff' : '#000000';
    document.documentElement.style.setProperty('--primary-color', primaryColor);
    document.documentElement.setAttribute("data-theme", theme);
    
    return(
        <div className={styles.forbidden}>
            <h1 className={styles.header}>You are not allowed to visit this resource -_-</h1>
            <button type="button" onClick={() => {navigate("/")}}>Go back</button>
        </div>
    );
}
