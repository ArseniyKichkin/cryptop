import { createSlice } from "@reduxjs/toolkit";
import { PayloadAction } from "@reduxjs/toolkit";
import { User } from "../../models/User";


interface CurrentState {
    users: User[];
    error: string | null;
}


const InitialState: CurrentState = {
    users: [],
    error: null
    
}

export const usersSlice = createSlice(
    {
        name: "users",
        initialState: InitialState,
        reducers: {
            addUser: (state: CurrentState, action: PayloadAction<User>) => {
                state.users.push(action.payload);
            },
            setUsers: (state: CurrentState, action: PayloadAction<User[]>) => {
                state.users = action.payload;
            },
            removeUser: (state, action: PayloadAction<number>) => {
                state.users = state.users.filter(user => user.id !== action.payload);
            },
            setError: (state, action: PayloadAction<string | null>) => {
                state.error = action.payload;
            }
        }
    }
)

export const { addUser, setUsers, removeUser, setError } = usersSlice.actions