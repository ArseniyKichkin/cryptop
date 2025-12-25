import { useDispatch } from "react-redux";
import { usersAPI } from "../features/users/usersAPI";
import { removeUser } from "../store/users/users";
import { foundUserSlice, setFoundUser } from "../store/foundUser/foundUser";

export const onDelete = () => {
    const dispatch = useDispatch();

    const handleDelete = async (userId: number) => {
        if (!window.confirm("Вы уверены, что хотите удалить пользователя?")) return;
        try {
            await usersAPI.deleteUser(userId);
            dispatch(removeUser(userId));
            dispatch(setFoundUser({foundUser: {id: null}}))
        } catch (err: any) {
            alert(`Ошибка удаления: ${err.message}`);
        }
    };

    return {
        handleDelete
    };
};