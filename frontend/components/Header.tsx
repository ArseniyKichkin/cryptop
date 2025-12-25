import * as React from "react";
import styles from "../styles/header.module.css"

interface HeaderProps {
    children?: React.ReactNode;
}

export default function Header({ children }: HeaderProps) {
    return (
        <div className={styles.header}>
            <div className={styles.logo}>
                <img src="/logo.png" className="logo-red-green"></img>
            </div>
            {children}
        </div>

    )
}