import * as React from "react";
import styles from "../styles/userProfile.module.css"
import { useNavigate } from "react-router-dom";


export default function Greeting() {
    const navigate = useNavigate();
    const [greeting, setGreeting] = React.useState("");

    React.useEffect(() => {
        setGreeting(getGreeting());
    }, []);

    function getGreeting(): string {
        const hour = new Date().getHours();
    
        if (hour >= 5 && hour < 12) return "Доброе утро";
        if (hour >= 12 && hour < 18) return "Добрый день";
        if (hour >= 18 && hour < 23) return "Добрый вечер";
        return "Доброй ночи";
    }
    return (
        <div className={styles.userInfoBar}>
            <h1 className={styles.greeting}>{greeting}</h1>
            <button className={styles.logout} onClick={() => {navigate("/")}}>Выйти</button>
        </div>
        
    )
}