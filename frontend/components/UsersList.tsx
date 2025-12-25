import * as React from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUsers, setError } from "../store/users/users";
import { RootState } from "../store";
import { usersAPI } from "../features/users/usersAPI";
import { UserCard } from "../components/UserCard";
import styles from "../styles/usersList.module.css"
import { User } from "../models/User"

interface UsersListProps {
    onEditUser: (user: User) => void;
}

const UsersList: React.FC<UsersListProps> = ({ onEditUser }: UsersListProps) => {
    const dispatch = useDispatch();
    const { users, error } = useSelector((state: RootState) => state.users);
    
    useEffect(() => {
        const loadUsers = async () => {
            try {
                const response = await usersAPI.getUsers();
                dispatch(setUsers(response.users));
            } catch (err: any) {
                dispatch(setError(err.message));
            }
        };
        loadUsers();
    }, [dispatch]);

    if (error) return <div>Ошибка: {error}</div>;

    const usersContent = (
        <div className={styles.usersList}>
            <h3 className="users-list-header">Список пользователей ({users.length})</h3>
            <div className={styles.scroll}>
                {users.map((user) => (
                    <UserCard key={user.id}
                    id={user.id} 
                    username={user.username} 
                    login={user.login} 
                    role={user.role}>
                        <button onClick={() => onEditUser(user)}>
                    Редактировать
                    
                </button></UserCard>

                        
                ))}
            </div>
        </div>
    );

    return usersContent;
};

export default UsersList;