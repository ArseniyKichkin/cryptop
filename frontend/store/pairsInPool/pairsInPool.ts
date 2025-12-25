import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import PairInfo from "../../models/PairInfo";

interface CurrentState {
    pairsInfo: PairInfo[];
}

const InitialState: CurrentState = {
    pairsInfo: [],
}

export const pairsInPoolSlice = createSlice(
    {
        name: "pairsInPool",
        initialState: InitialState,
        reducers:
        {
            setPairsInPool: (state: CurrentState, action: PayloadAction<PairInfo[]>) => {
                state.pairsInfo = action.payload;
            }
        }
    }
)