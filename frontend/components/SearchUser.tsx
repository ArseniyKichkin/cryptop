import * as React from "react";
import { User } from "../models/User";
import styles from "../styles/searchUserForm.module.css"
import { UserCard } from "./UserCard";
import { useAppDispatch, useAppSelector } from "../hooks";
import { setFoundUser } from "../store/foundUser/foundUser";

interface UsersListProps {
    onEditUser?: (user: User) => void;
}

export default function SearchUserForm({ onEditUser }: UsersListProps) {
    const dispatch = useAppDispatch()
    const foundUser = useAppSelector(state => state.foundUser)
    const HandleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const query = formData.get("search_query");
        
        if (! query) {
            alert("Введите ID/логин");
            return;
        }
        try {
            const response = await fetch(`/api/search-user?user_id=${encodeURIComponent(query as string)}`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },

                });
            if (!response.ok) {
                throw new Error(`Ошибка ${response.status}`);
            }
            const data = await response.json();
            dispatch(setFoundUser(data))
        } catch(error) {
            alert(`Ошибка при запросе ${error}`)
        }
    }

    const handleUserDeleted = (deletedUserID: number) => {
        if (foundUser.id && foundUser.id === deletedUserID) {
            dispatch(setFoundUser(null))
        }
    }

    return (
    <>
        <form className="users-search-form" name="usersSearchForm" onSubmit={HandleSubmit}>
            <div className="search-section">
                <div className={styles.inputBox}>
                    <input id="search-user-field" type="text" name="search_query" 
                        placeholder="Найти пользователя по логину/id" />
                </div>
                <button type="submit">Искать</button>
            </div>
        </form>
        {foundUser.id && (
                <UserCard 
                    key={foundUser.id}
                    id={foundUser.id} 
                    username={foundUser.username} 
                    login={foundUser.login} 
                    role={foundUser.role}
                    onUserDeleted={handleUserDeleted}
                    ><button onClick={() => onEditUser(foundUser)}>
                    Редактировать
                </button></UserCard>
        )}
    </>
    );
  }
  
