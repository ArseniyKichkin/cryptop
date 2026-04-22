import * as React from "react";
import styles from "../styles/footer.module.css"
const logo = require("../src/assets/logo.png")

export default function Footer() {
    return (
        <>
            <div className={styles.footer}>
                <div className={styles.logo}>
                    <img src={logo} className="logo-red-green"></img>
                </div>
            </div>
        </>
    )
}
