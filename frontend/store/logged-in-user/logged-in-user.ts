import { createSlice } from "@reduxjs/toolkit";


interface UserState {
    id: number | null;
    username: string | null;
    role: string | null;
    token: string | null;
    totalAssets: number | null;
}

const initialState: UserState = {
    id: null,
    username: null,
    role: null,
    token: null,
    totalAssets: null,
};

export const userSlice = createSlice({
    name: "logged-in-user",
    initialState,
    reducers: {
        loginSuccess(state, action) {
            state.id = action.payload.id;
            state.username = action.payload.username;
            state.token = action.payload.token;
            state.totalAssets = action.payload.totalAssets;
            state.role = action.payload.role;
        },
        logout(state) {
            state.id = null;
            state.username = null;
            state.token = null;
            state.totalAssets = null;
        }
    }
});

export const {loginSuccess, logout} = userSlice.actions

