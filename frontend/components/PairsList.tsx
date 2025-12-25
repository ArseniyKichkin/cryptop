import * as React from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPairs, setError } from "../store/pairs/pairs";
import { RootState } from "../store";
import { pairsAPI } from "../features/pairs/pairsAPI";
import { PairCard } from "../components/PairCard";
import styles from "../styles/pairsList.module.css"


const PairsList: React.FC = () => {
    const dispatch = useDispatch();
    const { pairs, error } = useSelector((state: RootState) => state.pairs);
    
    useEffect(() => {
        const loadPairs = async () => {
            try {
                const response = await pairsAPI.getPairs();
                console.log('pairs: ', response);
                dispatch(setPairs(response.pairs));
            } catch (err: any) {
                dispatch(setError(err.message));
            }
        };
        loadPairs();
    }, [dispatch]);

    if (error) return <div>Ошибка: {error}</div>;

    const pairsContent = (
        <div className={styles.pairsList}>
            <h3 className={styles.pairsListHeader}>Список торговых пар ({pairs.length})</h3>
            <div className={styles.scroll}>
                {pairs.map((pair) => (
                    <PairCard 
                        key={pair.id}
                        id={pair.id} 
                        pairname={`${pair.first.name}/${pair.second.name}`} 
                    />
                ))}
            </div>
        </div>
    );

    return pairsContent;
};

export default PairsList;