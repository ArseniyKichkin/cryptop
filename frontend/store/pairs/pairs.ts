import { createSlice } from "@reduxjs/toolkit";
import { PayloadAction } from "@reduxjs/toolkit";
import PairInfo from "../../models/PairInfo";


interface CurrentState {
    pairs: PairInfo[];
    error: string | null;
}


const InitialState: CurrentState = {
    pairs: [],
    error: null
}

export const pairsSlice = createSlice(
    {
        name: "pairs",
        initialState: InitialState,
        reducers: {
            addPair: (state: CurrentState, action: PayloadAction<PairInfo>) => {
                state.pairs.push(action.payload);
            },
            setPairs: (state: CurrentState, action: PayloadAction<PairInfo[]>) => {
                state.pairs = action.payload;
            },
            removePair: (state, action: PayloadAction<number>) => {
                state.pairs = state.pairs.filter(pair => pair.id !== action.payload);
            },
            setError: (state, action: PayloadAction<string | null>) => {
                state.error = action.payload;
            },
        }
    }
)

export const { addPair, setPairs, removePair, setError } = pairsSlice.actions