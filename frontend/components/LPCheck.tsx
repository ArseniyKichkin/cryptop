import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks";
import * as React from "react";


export function LPCheck({ children }: { children: JSX.Element }) {
    const user = useAppSelector(state => state.loggedInUser)

    if (!user) {
        return <Navigate to="/" replace />;
    }
    

    if (user.role !== "liquidity-provider") {
        return <Navigate to="/forbidden" replace />;
    }

    return children;
}