import * as React from "react";
import styles from "../styles/footer.module.css"

export default function Footer() {
    return (
        <>
            <div className={styles.footer}>
                <div className="logo">
                    <img src="/logo.png" className="logo-red-green"></img>
                </div>
            </div>
        </>
    )
}