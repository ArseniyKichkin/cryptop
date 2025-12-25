import { createSlice } from "@reduxjs/toolkit";
import PairInfo from "../../models/PairInfo";


interface FoundPair {
    id: number | null;
    name: string | null;
}

const initialState: PairInfo = {
    id: null,
    name: null,
    first:
        {
            name: null, 
            amount: 0
        },
    second:
        {
            name: null, 
            amount: 0
        },
};

export const foundPairSlice = createSlice({
    name: "foundPair",
    initialState,
    reducers: {
        setFoundPair(state, action) {
            state.id = action.payload.id;
            state.name = action.payload.name;
        },
    }
});

export const { setFoundPair } = foundPairSlice.actions
