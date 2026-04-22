import * as React from "react";
import Header from "./Header";
import Footer from "./Footer";
import { useState } from "react";
import ThemeSwitcher from "./ThemeSwitcher";
import LoginForm from "./LoginForm";
import styles from "../styles/home.module.css"
import { addNotification } from "../store/notifications/notifications";
import { usersAPI } from "../features/users/usersAPI";
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from "../hooks";
import { loginSuccess } from "../store/logged-in-user/logged-in-user";
import SignUpForm from "./SignUpForm";


export default function Home() {
    const [isPopUpOpen, setIsPopUpOpen ] = useState(false)
    const user = useAppSelector(state => state.loggedInUser)
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const handleLogin = async (login: string, password: string) => {
        try {
            const response = await usersAPI.login(login, password);
            
            if (response.user.role == "user") {
                navigate(`/user/`);

            } else if (response.user.role == "admin") {
                navigate(`/admin/`);
            } else if (response.user.role == "liquidity-provider") {
                navigate(`/liquidity-provider/`)
            }
            dispatch(loginSuccess(response.user))            
            
        } catch (error) {
            dispatch(addNotification({
                id: Date.now().toString(),
                message: error.message,
                type: "error"
             }));
             
        }
        
    }

    const onSubmit = async (username: string, login: string, password: string) => {
        await usersAPI.registerUser(username, login, password)
        setIsPopUpOpen(false)
    }
    
    const handleOpenPopUp = () => {
        setIsPopUpOpen(true)
    }
    const onClose = () => {
        setIsPopUpOpen(false)
    }

    return (
        <React.Fragment>
            <Header>
                <ThemeSwitcher></ThemeSwitcher>
            </Header>
            <main className={styles.main}>
                {!isPopUpOpen && 
                    <LoginForm onSubmit={handleLogin}>
                    <div className={styles.submitButtons}>
                        <button type="submit"  className="submit-button">Войти</button>
                        <button onClick={() => {handleOpenPopUp()}} className="submit-button">Создать аккаунт</button>
                    </div>
                </LoginForm>
                }
                
                
            </main>
            {isPopUpOpen &&
                <SignUpForm onSubmit={onSubmit} onClose={onClose}></SignUpForm>
            }

            <Footer></Footer>
            </React.Fragment>
    );
}