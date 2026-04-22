    import { createRoot, Root } from 'react-dom/client';
    import * as React from "react";
    import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
    import Home from "../components/Home";
    import Admin from "../components/Admin";
    import LiquidityProvider from '../components/LiquidityProvider';
    import { Provider } from "react-redux";
    import { store, persistor } from "../store";
    import UserProfile from '../components/UserProfile';
    import { AdminCheck } from '../components/AdminCheck';
    import { LPCheck } from '../components/LPCheck';
    import { PersistGate } from 'redux-persist/integration/react'
    import Forbidden from '../components/Forbidden';
    import NotificationContainer from '../components/NotificationContainer';
    import '../styles/index.css'

    const root: Root = createRoot(document.getElementById("root"));

    root.render(
        <Provider store={store}>
            <PersistGate loading={null} persistor={persistor} >
                <Router>
                <NotificationContainer></NotificationContainer>
                    <Routes>
                        <Route path="/admin" element={
                            <AdminCheck>
                                <Admin />
                            </AdminCheck>} 
                        />
                        <Route path="/user/" element={<UserProfile />} />
                        <Route path="/liquidity-provider" element={
                            <LPCheck>
                                <LiquidityProvider />
                            </LPCheck>}
                        />
                        <Route path="/" element={<Home />} />
                        <Route path='/forbidden' element = {<Forbidden />} />
                    </Routes>
                </Router>
            </PersistGate>
        </Provider>
    );