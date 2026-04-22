import * as React from "react";
import styles from "../styles/header.module.css"
const logo = require("../src/assets/logo.png")

interface HeaderProps {
    children?: React.ReactNode;
}

export default function Header({ children }: HeaderProps) {
    return (
        <div className={styles.header}>
            <div className={styles.logo}>
                <img src={logo} className={styles.logo_red_green}></img>
            </div>
            {children}
        </div>

    )
}
