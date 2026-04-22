import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks";
import * as React from "react";


export function AdminCheck({ children }: { children: JSX.Element }) {
    const user = useAppSelector(state => state.loggedInUser);

    if (!user) {
        return <Navigate to="/" replace />;
    }

    if (user.role !== "admin") {
        return <Navigate to="/forbidden" replace />;
    }

    return children;
}
