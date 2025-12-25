import AssetInfo from "./AssetInfo";
export interface User {
    id: number;
    username: string;
    login: string;
    role: string; 
    createdAt: string;
    updatedAt: string;
}

export interface UsersResponse {
    users: User[];
    total: number;
}

export interface UserAssetsResponse {
    assets: AssetInfo[];
    total: number;
}

export interface CreateUserRequest {
    ID: number;
    Username: string;
    Login: string;
    Role: string;
}

export interface LoginResponse {
    token: string;
    user: User;
}