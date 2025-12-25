import { User, UsersResponse, CreateUserRequest, UserAssetsResponse, LoginResponse } from "../../models/User";
import AssetInfo from "../../models/AssetInfo";
import { UserTotalAssets } from "../../models/UserTotalAssets";


const API_BASE_URL = "/api";

export const usersAPI = {
    async registerUser(username: string, login: string, password: string): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username,
                login: login,
                password: password
            })
        })
        if (!response.ok) {
            throw new Error("Failed to register user")
        }
        return response.json()
    },
    async getUser(userID: number): Promise<User> {
        const response = await fetch(`${API_BASE_URL}/search-user?user_id=${userID}`);
        if (!response.ok) {
            throw new Error("Failed to get user");
        }
        const data = await response.json();

        return data;
    },
    async authFetch (url: string, options: RequestInit = {}) {
        const token = localStorage.getItem("token");
    
        return fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${token}`,
            },
        });
    },
    async getUserTotalAssetsByAdmin(id: number): Promise<UserTotalAssets> {
        
        const response = await usersAPI.authFetch(`${API_BASE_URL}/admin/users/${id}`);
        if (!response.ok) {
            throw new Error("Failed to get total assets");
        }
        const data = await response.json();

        return data;
    },
    async getUserTotalAssets(): Promise<UserTotalAssets> {
        
        const response = await usersAPI.authFetch(`${API_BASE_URL}/user-total-assets`);
        if (!response.ok) {
            throw new Error("Failed to get total assets");
        }
        const data = await response.json();

        return data;
    },
    async getAssetInfo(assetId: number): Promise<AssetInfo> {
        const response = await fetch(`${API_BASE_URL}/asset?asset_id=${assetId}`);
        if (!response.ok) {
            throw new Error("Failed to fetch asset info");
        }
        const data = await response.json();

        return data;
    },
    async getUserAssets(): Promise<UserAssetsResponse> {
        const response = await usersAPI.authFetch(`${API_BASE_URL}/user`);
        if (!response.ok) {
            throw new Error(`Failed to fetch user assets`);
        }
        const data = await response.json();
        return data;
    },
    async getUsers(): Promise<UsersResponse> {
        const response = await fetch(`${API_BASE_URL}/users`);
        if (!response.ok) {
            throw new Error("Failed to fetch users");
        }
        return response.json();
    },

    async deleteUser(userId: number): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/delete-user?user_id=${userId}`, {
            method: "DELETE",
        });
        if (!response.ok) {
            throw new Error("Failed to delete user");
        }
    },

    async createUser(userData: CreateUserRequest): Promise<User> {
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(userData),
        });
        if (!response.ok) {
            throw new Error("Failed to create user");
        }
        return response.json();
    },

    async login(login: string, password: string): Promise< LoginResponse > {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ login, password })
        });
        
        if (!response.ok) {
            throw new Error("Login failed");
        }
        
        const data = await response.json();
        localStorage.setItem("token", data.token);        
        return data;
    },

    async updateUser(id: number, userData: Partial<User>) {
        const response = await fetch(`${API_BASE_URL}/update-user`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(userData),
        });
        if (!response.ok) {
            throw new Error("Failed to update user");
        }
        return response.json();
    }
};
