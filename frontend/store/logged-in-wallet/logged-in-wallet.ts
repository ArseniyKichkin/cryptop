import { createSlice } from "@reduxjs/toolkit";


interface CurrentState {
    id: number
}


const InitialState: CurrentState = {
    id: 0   
}

export const walletSlice = createSlice(
    {
        name: "wallet",
        initialState: InitialState,
        reducers: {
            loginSuccess(state, action) {
                state.id = action.payload.id;
            },
            logout(state) {
                state.id = null;
            }
        }
    }
)

export const { loginSuccess, logout } = walletSlice.actions