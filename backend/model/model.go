package model

import (
	"time"
)

type User struct {
	ID        int64     `db:"id"`
	Username  string    `db:"username"`
	Login     string    `db:"login"`
	Role      string    `db:"role"`
	WalletID  int64     `db:"wallet_id"`
	CreatedAt time.Time `db:"created_at"`
	UpdatedAt time.Time `db:"updated_at"`
	Password  string    `db:"password"`
}

type UserResponse struct {
	ID       int64  `json:"id"`
	Login    string `json:"login"`
	Username string `json:"username"`
	Role     string `json:"role"`
}

type Pair struct {
	ID            int64     `db:"id"`
	Name          string    `db:"name"`
	FirstAssetID  int64     `db:"asset_one"`
	SecondAssetID int64     `db:"asset_two"`
	CreatedAt     time.Time `db:"created_at"`
	UpdatedAt     time.Time `db:"updated_at"`
}

type Asset struct {
	ID     int64   `db:"id"`
	Name   string  `db:"name"`
	Amount float32 `db:"amount"`
}

type PairResponse struct {
	ID     int64     `json:"id"`
	First  AssetInfo `json:"first"`
	Second AssetInfo `json:"second"`
	Name   string    `json:"name"`
}

type AssetInfo struct {
	Name   string  `json:"name"`
	Symbol string  `json:"symbol"`
	Amount float64 `json:"amount"`
}
