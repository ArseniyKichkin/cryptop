import * as React from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import UsersList from "./UsersList";
import SearchUserForm from "./SearchUser";
import SearchPair from "./SearchPair";
import { setPairs, setError } from "../store/pairs/pairs";
import { setUsers } from "../store/users/users";
import { PairCard } from "./PairCard";
import { User } from "../models/User";
import Header from "./Header";
import Footer from "./Footer";
import ThemeSwitcher from "./ThemeSwitcher";
import AddPair from "./AddPair";
import styles from "../styles/admin.module.css"
import { setFoundPair } from "../store/foundPair/foundPair";
import { RootState } from "../store";
import { useEffect, useState } from "react";
import { pairsAPI } from "../features/pairs/pairsAPI";
import { usersAPI } from "../features/users/usersAPI";
import { onDelete } from "../services/handleDeletePair";
import EditUser from "./PopUpWindow";
import { setFoundUser } from "../store/foundUser/foundUser";
import { useNavigate } from "react-router-dom";
import Greeting from "./Greeting";

export default function App() {
    const { handleDelete } = onDelete();
    const foundPair = useAppSelector(state => state.foundPair)
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const dispatch = useAppDispatch();
    const { pairs, error } = useAppSelector((state: RootState) => state.pairs);
    
    const handlePairDeleted = (deletedPairID: number) => {
        if (foundPair.id && foundPair.id === deletedPairID) {
            handleDelete(foundPair.id)
            dispatch(setFoundPair({
                foundPair: {
                    id: null,
                    name: null,
                }
            }))
            console.log("Now pair is ", foundPair);
        }
    }

    const handleEdit = (user: User) => {
        setEditingUser(user);
    };

    const handleSave = async (userData: Partial<User>) => {
        try {
            await usersAPI.updateUser(editingUser!.id, userData);
            const response = await usersAPI.getUsers();
            dispatch(setUsers(response.users));
            const resp = await usersAPI.getUser(editingUser!.id)
            dispatch(setFoundUser(resp))
        } catch (error) {
            console.error('Failed to update user:', error);
        }
    };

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

    return (
        <React.Fragment>
        <Header>
            <ThemeSwitcher></ThemeSwitcher>
        </Header>
        <main className={styles.main}>
            <Greeting></Greeting>
        <div className={styles.panels}>
            <div className={styles.usersMgmtPanel}>
                    <SearchUserForm onEditUser={handleEdit}></SearchUserForm>
                    <UsersList onEditUser={handleEdit}></UsersList>
                    <EditUser
                    user={editingUser}
                    isOpen={!!editingUser}
                    onClose={() => setEditingUser(null)}
                    onSave={handleSave}
                />
            </div>
            <div className={styles.pairsMgmtPanel}>
                <h3 className={styles.addPairHeader}>Добавить торговую пару</h3>
                <AddPair></AddPair>
                <SearchPair>
                    {(pair) => <div className={styles.pairButtons}>
                        <button onClick={()=>{handlePairDeleted(foundPair.id)}} className={styles.deletePair}>❌</button>
                    </div>}
                </SearchPair>
                <div className={styles.pairsList}>
                    <h3 className={styles.pairsListHeader}>Список торговых пар ({pairs.length})</h3>
                    <div className={styles.scroll}>
                        {pairs.map((pair) => (
                            <PairCard 
                                key={pair.id}
                                id={pair.id} 
                                pairname={`${pair.name}`}
                                children={
                                    <div className={styles.pairButtons}>
                                        <button onClick={
                                            () => {handleDelete(pair.id)}
                                        } className={styles.deletePair}>❌</button>
                                    </div>
                                }
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
        </main>
        <Footer></Footer>
        </React.Fragment>
    );
}
