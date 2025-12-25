import * as React from "react";
import styles from "../styles/loginForm.module.css"

interface LoginFormProps {
    children: React.ReactNode;
    onSubmit: (login: string, password: string) => void;
}

export default function LoginForm ({children, onSubmit}: LoginFormProps) {
    const [ login, setLogin ] = React.useState("")
    const [ password, setPassword ] = React.useState("")

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        onSubmit(login, password)
    }

    return (
        <form className={styles.loginForm} onSubmit={handleSubmit}>
            <h1 className={styles.loginFormHeader}>Вход</h1>
            <div className={styles.inputBox}>
                <input type="text" onChange={(e) => setLogin(e.target.value)} placeholder="Имя пользователя" required></input>
            </div>
            <div className={styles.inputBox}>
                <input type="password" onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" required></input>
            </div>
            {children}                    
        </form>
    )
}