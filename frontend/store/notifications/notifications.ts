import { createSlice } from "@reduxjs/toolkit";
import { PayloadAction } from "@reduxjs/toolkit";

interface NotificationState {
    id: string;
    message: string;
    type: 'error' | 'success' | 'warning' | 'info';
  }
  
  const initialState: NotificationState[] = [];

  export const notificationsSlice = createSlice({
    name: "notifications",
    initialState,
    reducers: {
        addNotification(state, action) {
            state.push(action.payload)
        },
        removeNotification: (state, action: PayloadAction<string>) => {
            state = state.filter(notification => notification.id !== action.payload);
        },
    }
});

export const { addNotification, removeNotification } = notificationsSlice.actions