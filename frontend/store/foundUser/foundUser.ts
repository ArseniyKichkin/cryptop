import { createSlice } from "@reduxjs/toolkit";


interface FoundUser {
    id: number | null;
    username: string | null;
    login: string | null;
    role: string | null;
    createdAt: string;
    updatedAt: string;
}

const initialState: FoundUser = {
    id: null,
    username: null,
    login: null,
    role: null,
    createdAt: null,
    updatedAt: null,
};

export const foundUserSlice = createSlice({
    name: "foundUser",
    initialState,
    reducers: {
        setFoundUser(state, action) {
            state.id = action.payload.id;
            state.username = action.payload.username;
            state.login = action.payload.login;
            state.role = action.payload.role;
        },
    }
});

export const { setFoundUser } = foundUserSlice.actions
