import * as React from "react";
import { onDelete } from "../services/handleDeleteUser";

interface LPButtonsProps {
    id: number;
}

export default function LPButtons ({ id }: LPButtonsProps) {
    const { handleDelete } = onDelete();
    return (
        <button 
            type="button"
            className="delete-btn"
            onClick={() => handleDelete(id)}
        >❌
        </button>
    );
}

