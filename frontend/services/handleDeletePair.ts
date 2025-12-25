import { useAppDispatch } from "../hooks";
import { pairsAPI } from "../features/pairs/pairsAPI";
import { removePair } from "../store/pairs/pairs";
import { setFoundPair } from "../store/foundPair/foundPair";

export const onDelete = () => {
    const dispatch = useAppDispatch();

    const handleDelete = async (pairId: number) => {
        if (!window.confirm("Вы уверены, что хотите удалить торговую пару?")) return;
        try {
            await pairsAPI.deletePair(pairId);
            dispatch(removePair(pairId));
            dispatch(setFoundPair({foundPair: {
                id: null,
                name: null,
            }}))
        } catch (err: any) {
            alert(`Ошибка удаления: ${err.message}`);
        }
    };

    return {
        handleDelete
    };
};