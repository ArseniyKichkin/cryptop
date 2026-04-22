import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { usersSlice } from "./users/users";
import {
    persistStore,
    persistReducer,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
    } from 'redux-persist'
import storage from 'redux-persist/lib/storage';
import { pairsSlice } from "./pairs/pairs";
import { userSlice } from "./logged-in-user/logged-in-user";
import { walletSlice } from "./logged-in-wallet/logged-in-wallet";
import { userAssetsSlice } from "./user-assets/user-assets";
import { foundPairSlice } from "./foundPair/foundPair";
import { foundUserSlice } from "./foundUser/foundUser";
import { currentThemeSlice } from "./currentTheme/currentTheme";
import { notificationsSlice } from "./notifications/notifications";

const persistConfig = {
    key: "root",
    storage,
    blacklist: ['notifications'],
  };

const rootReducer = combineReducers({
    users: usersSlice.reducer,
    pairs: pairsSlice.reducer,
    user: userSlice.reducer,
    wallet: walletSlice.reducer,
    userAssets: userAssetsSlice.reducer,
    foundPair: foundPairSlice.reducer,
    foundUser: foundUserSlice.reducer,
    loggedInUser: userSlice.reducer,
    currentTheme: currentThemeSlice.reducer,
    notifications: notificationsSlice.reducer,
})

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          serializableCheck: {
            ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
          },
        }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
