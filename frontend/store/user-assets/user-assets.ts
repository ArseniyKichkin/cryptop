import AssetInfo from "../../models/AssetInfo"
import { createSlice } from "@reduxjs/toolkit"
import { PayloadAction } from "@reduxjs/toolkit"

interface CurrentState {
    userAssets: AssetInfo[];
    error: string | null;
    totalUserAssets: number | null;
}

const InitialState: CurrentState = {
    userAssets: [],
    error: null,
    totalUserAssets: null,
}

export const userAssetsSlice = createSlice(
    {
        name: "userAssets",
        initialState: InitialState,
        reducers: {
            setUserAssets: (state: CurrentState, action: PayloadAction<AssetInfo[]>) => {
                state.userAssets = action.payload;
            },
            setTotalUserAssets: (state: CurrentState, action: PayloadAction<number>) => {
                state.totalUserAssets = action.payload;
            },
            setError: (state: CurrentState, action: PayloadAction<string | null >) => {
                state.error = action.payload;
            }
        }
    }
)

export const {setUserAssets, setTotalUserAssets, setError } = userAssetsSlice.actions