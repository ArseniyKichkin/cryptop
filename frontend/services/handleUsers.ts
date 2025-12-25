import { useDispatch, useSelector } from "react-redux";
import { usersAPI } from "../features/users/usersAPI";
import { setUsers, removeUser, setError } from "../store/users/users";


export const handleDelete = async (userId: number) => {
    const dispatch = useDispatch();

    if (!window.confirm("Вы уверены, что хотите удалить пользователя?")) return;
    try {
        await usersAPI.deleteUser(userId);
        dispatch(removeUser(userId));
    } catch (err) {
        alert(`Ошибка удаления: ${err.message}`);
    }
};