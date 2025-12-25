import * as React from "react";
import styles from "../styles/admin.module.css"
import { useAppDispatch } from "../hooks";
import { addPair } from "../store/pairs/pairs";

export default function AddPair () {
    const dispatch = useAppDispatch()

    const HandleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget)
        var ticker1 = formData.get("ticker1")
        var ticker2 = formData.get("ticker2")
        console.log(typeof ticker1, " ", ticker2)
        if (!ticker1 || !ticker2) {
            alert("Введите имя торговой пары")
            return;
        }
        
        try {
            const pairName = `${ticker1}/${ticker2}`;
            const response = await fetch(`/api/add-pair`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        FirstName: ticker1,
                        SecondName: ticker2
                    })
                }
            )
            if (!response.ok) {
                throw new Error(`Ошибка ${response.status}`);
            }
            
            const data = await response.json();
            console.log("AddPair ", data);
            
            dispatch(addPair(data))
        } catch(error) {
            alert(`Ошибка при запросе ${error}`)
        }
    }

    return (
        <form className={styles.addPair} onSubmit={HandleSubmit}>
            <div className="input-section">
                <div className={styles.inputBox}>
                    <input className="add-pair-field" placeholder="Тикер 1" name="ticker1">
                    </input>
                    <span className={styles.tickerDelimiter}>/</span>
                    <input className="add-pair-field" placeholder="Тикер 2" name="ticker2">
                    </input>
                </div>
            </div>
            <div className="add-pair-button">
                <button className="add-pair-button" type="submit">Добавить</button>
            </div>
        </form>
    )
}
