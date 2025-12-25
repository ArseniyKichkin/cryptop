import * as React from "react";
import styles from "../styles/pairCard.module.css"
import { Pair } from "../models/Pair";

interface PairCardProps {
    id: number;
    pairname: string;
    children?: React.ReactNode;
    // children?: (pair: Pair | null) => React.ReactNode;
}

export const PairCard: React.FC<PairCardProps> = ({ id, pairname, children }) => {
    return (
        <div>
            <div key={id} className={styles.pairCard}>
                <div className={styles.pairInfo}>
                    <div className={styles.pairName}>{pairname}</div>
                    <div className={styles.pairId}>ID: {id} </div>
                </div>
                
                {children}
            </div>
        </div>
    )
}