import { useEffect, useRef, useState } from "react";
import * as React from "react";
import styles from "../styles/themeSwitcher.module.css"
import { useAppDispatch, useAppSelector } from "../hooks";
import { setCurrentTheme } from "../store/currentTheme/currentTheme";

export default function ThemeSwitcher() {
    const dispatch = useAppDispatch();
    const theme = useAppSelector(state => state.currentTheme.theme);
    console.log("Now theme is ", theme);
    
    const animRef = useRef<HTMLDivElement | null>(null);

    const applyTheme = (theme: string) => {
        const primaryColor = theme === 'light' ? '#ffffff' : '#000000';
        document.documentElement.style.setProperty('--primary-color', primaryColor);
        document.documentElement.setAttribute("data-theme", theme);
    };

    useEffect(() => {
        const saved = theme;
        dispatch(setCurrentTheme(saved));
        applyTheme(saved);
        
        console.log("Theme loaded:", saved);
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === "dark" ? "light" : "dark";
        console.log("Switching theme to:", newTheme);

        if (animRef.current) {
            const el = animRef.current;
            
            el.classList.remove(styles.active);
            void el.offsetWidth; 
            el.classList.add(styles.active);

            setTimeout(() => {
                el.classList.remove(styles.active);
            }, 1500);
        }

        setTimeout(() => {
            applyTheme(newTheme);
            dispatch(setCurrentTheme(newTheme))
            console.log("Theme applied:", newTheme);
        }, 300);
    };

    return (
        <>
            <button 
                id="theme-switcher" 
                className={styles.themeToggle} 
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
                <span className={styles.themeIcon}>
                    {theme === "dark" ? "☀️" : "🌙"}
                </span>
            </button>

            <div 
                id="theme-animation" 
                ref={animRef} 
                className={styles.themeAnimation}
            ></div>
        </>
    );
}