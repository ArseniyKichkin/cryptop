import { Pair, PairsResponse } from "../../models/Pair"

const API_BASE_URL = "/api";

export const pairsAPI = {
    getPrice: async (pairID: number, amount: number) => {
        const response = await fetch(
            `/api/pairs/${pairID}/price?amount=${amount}`
        );
        
        const data = await response.json()
        if (!response.ok) {
            throw new Error(data.error || 'Failed to get buy price');
        }
        
        return data;
    },
    getSellPrice: async (pairID: number, amount: number) => {
        console.log("selliing");
        const response = await fetch(
            `/api/pairs/${pairID}/sell-price?amount=${amount}`
        );
        
        const data = await response.json()
        if (!response.ok) {
            throw new Error(data.error || 'Failed to get sell price');
        }
        
        return data;
    },
    getPairsByAsset: async (asset: string) => {
        const response = await fetch(`${API_BASE_URL}/pairs-by-asset?asset=${asset}`)
        if (!response.ok) {
            throw new Error("Failed to fetch pairs by asset");
        }
        return response.json();
    },
    updatePair: async (pairID: number, data: { 
        first: { amount: number }, 
        second: { amount: number } 
    }) => {
        const response = await fetch(`/api/add-liquidity`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                pairId: pairID,
                firstAmount: data.first.amount,
                secondAmount: data.second.amount
            })
        });
        return response.json();
    },
    async getPairs(): Promise<PairsResponse> {
        const response = await fetch(`${API_BASE_URL}/pairs`);
        if (!response.ok) {
            throw new Error("Failed to fetch pairs");
        }
        return response.json();
    },
    async deletePair(pairId: number): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/delete-pair?pair_id=${pairId}`, {
            method: "DELETE",
        });
        if (!response.ok) {
            throw new Error("Failed to delete pair");
        }
    },
}
