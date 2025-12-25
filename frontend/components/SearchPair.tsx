import * as React from "react";
import { Pair } from "../models/Pair";
import styles from "../styles/pairsSearchForm.module.css"
import { PairCard } from "./PairCard";
import { useAppSelector, useAppDispatch } from "../hooks";
import { setFoundPair } from "../store/foundPair/foundPair";
import { onDelete } from "../services/handleDeletePair";

interface SearchPairProps {
    children?: (pair: Pair | null) => React.ReactNode;
    onBuyClick?: (pair: number) => void;
    onSellClick?: (pair: number) => void;
}

export default function SearchPair({ children, onBuyClick, onSellClick } : SearchPairProps) {
    const { handleDelete } = onDelete();
    const [searchResult, setSearchResult] = React.useState<Pair | null>(null);
    const foundPair = useAppSelector(state => state.foundPair)
    const dispatch = useAppDispatch()
    const HandleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget)
        var query = formData.get("search_query")
        console.log(typeof query, " ", query)
        if (!query) {
            alert("Введите id/имя торговой пары")
            return;
        }
        
        try {
            const response = await fetch(`/api/search-pair/?search_query=${encodeURIComponent(query as string)}`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            )
            if (!response.ok) {
                throw new Error(`Ошибка ${response.status}`);
            }
            
            const data = await response.json();
            setSearchResult(data);
            dispatch(setFoundPair(data))
            console.log("Found Pair is ", foundPair);
            
        } catch(error) {
            alert(`Ошибка при запросе ${error}`)
        }
    }

    return (
        <>
            <form className={styles.pairsSearchForm} onSubmit={HandleSubmit}>
                <div className={styles.searchSection}>
                    <div className={styles.inputBox}>
                        <input className="search-pair-field" placeholder="ID или название пары" title="Найти торговую пару по id/имени" type="text" name="search_query">
                        </input>
                    </div>
                    <button className="search-button" type="submit">
                        Искать
                    </button>
                </div>
            </form>
            {foundPair.id && (
                <PairCard 
                    key={foundPair.id}
                    id={foundPair.id} 
                    pairname={foundPair.name} 
                    children=
                    {children && children(foundPair)}
                />
            )}
        </>
    );
}
