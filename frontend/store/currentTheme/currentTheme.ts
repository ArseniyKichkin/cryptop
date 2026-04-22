import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type Theme = "dark" | "light"

interface CurrentTheme {
    theme: Theme,
}

const initialState: CurrentTheme = {
    theme: "dark",
}

export const currentThemeSlice = createSlice({
    name: "currentTheme",
    initialState,
    reducers: {
        setCurrentTheme(state, action: PayloadAction<Theme>) {
            state.theme = action.payload;
        },
    }
});

export const { setCurrentTheme } = currentThemeSlice.actions
