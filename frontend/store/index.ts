import { configureStore } from "@reduxjs/toolkit";
import { usersSlice } from "./users/users";
import { pairsSlice } from "./pairs/pairs";
import { userSlice } from "./logged-in-user/logged-in-user";
import { walletSlice } from "./logged-in-wallet/logged-in-wallet";
import { userAssetsSlice } from "./user-assets/user-assets";
import { foundPairSlice } from "./foundPair/foundPair";
import { foundUserSlice } from "./foundUser/foundUser";

export const store = configureStore(
    {reducer: {
        users: usersSlice.reducer,
        pairs: pairsSlice.reducer,
        user: userSlice.reducer,
        wallet: walletSlice.reducer,
        userAssets: userAssetsSlice.reducer,
        foundPair: foundPairSlice.reducer,
        foundUser: foundUserSlice.reducer,
        loggedInUser: userSlice.reducer
    },}
);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
