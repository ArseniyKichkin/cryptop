import * as React from "react";
import styles from "../styles/signUpForm.module.css"
import { setError } from "../store/users/users";

interface SignUpFormProps {
    onSubmit: (username: string, login: string, password: string) => void;
    onClose: () => void;
}

export default function SignUpForm ({onSubmit, onClose}: SignUpFormProps) {
    const [ username, setUsername ] = React.useState("")
    const [ login, setLogin ] = React.useState("")
    const [ password, setPassword ] = React.useState("")
    const [ confirmPassword, setConfirmPassword ] = React.useState("")
    const [isClosing, setIsClosing] = React.useState(false)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (password !== confirmPassword) {
            setError("Пароли не совпадают!")
            return;
        }
        onSubmit(username, login, password)
    }

    const handleClose = () => {
        setIsClosing(true)
        setTimeout(() => {onClose()}, 400)
    }

    return (
        <div className={styles.signUpFormContainer}>
            <form className={`${styles.signUpForm} ${isClosing ? styles.scaleDownCenter : styles.scaleUpCenter}`} onSubmit={handleSubmit}>
                <h1 className={styles.signUpFormHeader}>Регистрация</h1>
                <div className={styles.inputBox}>
                    <input type="text" onChange={(e) => setUsername(e.target.value)} placeholder="Имя пользователя" required></input>
                    <input type="text" onChange={(e) => setLogin(e.target.value)} placeholder="Логин" required></input>
                    <input type="password" onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" required></input>
                    <input type="password" onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Повторите пароль" required></input>
                </div>
                <div className={styles.submitButtons}>
                    <button type="submit">Зарегистрироваться</button>
                    <button type="button" onClick={handleClose}>Отмена</button>
                </div>
            </form>
        </div>
    )
}