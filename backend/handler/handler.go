package handler

import (
	"crypto/sha256"
	"cryptop/service"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"strings"

	"time"

	"github.com/golang-jwt/jwt/v5"
)

var jwtSecret = []byte(os.Getenv("JWT_SECRET"))

type CreateUserRequest struct {
	Username string `json:"usrname"`
	Login    string `json:"login"`
	Role     string `json:"role"`
}

type CreatePairRequest struct {
	FirstName  string `json:"firstName"`
	SecondName string `json:"secondName"`
}

type UserResponse struct {
	ID        int64     `json:"id"`
	Username  string    `json:"username"`
	Login     string    `json:"login"`
	Role      string    `json:"role"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type AssetResponse struct {
	Name   string  `json:"name"`
	Amount float32 `json:"amount"`
}

type CheckUserExistsRequest struct {
	Login    string `json:"login"`
	Password string `json:"password"`
}

type CheckUserExistsResponse struct {
	Success bool  `json:"success"`
	ID      int64 `json:"id"`
}

type PairResponse struct {
	ID        int64         `json:"id"`
	Name      string        `json:"name"`
	First     AssetResponse `json:"first"`
	Second    AssetResponse `json:"second"`
	CreatedAt time.Time     `json:"created_at"`
	UpdatedAt time.Time     `json:"updated_at"`
}

type RegisterUserRequest struct {
	UserName string `json:"username"`
	Login    string `json:"login"`
	Password string `json:"password"`
}

type LoginUserRequest struct {
	UserName string `json:"username"`
	Login    string `json:"login"`
	Password string `json:"password"`
}

type UpdateUserRequest struct {
	ID       int64  `json:"id"`
	Login    string `json:"login"`
	Username string `json:"username"`
}

type BuyAssetRequest struct {
	PairID int64   `json:"pairID"`
	Amount float32 `json:"amount"`
}

type SellAssetRequest struct {
	PairID int64   `json:"pairID"`
	Amount float32 `json:"amount"`
}

type UpdatePairRequest struct {
	ID           int64   `json:"pairId"`
	FirstAmount  float32 `json:"firstAmount"`
	SecondAmount float32 `json:"secondAmount"`
}

type Handler struct {
	service *service.Service
}

func NewHandler(service *service.Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) GetUsers(w http.ResponseWriter, r *http.Request) {
	users, err := h.service.GetUsers(r.Context())
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	var userResponse []UserResponse
	for _, user := range users {
		userResponse = append(userResponse, UserResponse{
			ID:        user.ID,
			Username:  user.Username,
			Login:     user.Login,
			Role:      user.Role,
			CreatedAt: user.CreatedAt,
		})
	}
	response := map[string]interface{}{
		"users": userResponse,
		"total": len(users),
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func (h *Handler) GetUserAssets(w http.ResponseWriter, r *http.Request) {
	userIDFromCtx := r.Context().Value("userID").(int64)
	userAssets, err := h.service.GetUserAssets(r.Context(), userIDFromCtx)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
	var assetsResponse []AssetResponse
	for _, asset := range userAssets {
		assetsResponse = append(assetsResponse, AssetResponse{
			Name:   asset.Name,
			Amount: asset.Amount,
		})
	}
	response := map[string]interface{}{
		"assets": assetsResponse,
		"total":  len(userAssets),
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func (h *Handler) GetUserAssetsByAdmin(w http.ResponseWriter, r *http.Request) {
	userIDStr := strings.TrimPrefix(r.URL.Path, "/api/admin/users/")
	userID, _ := strconv.ParseInt(userIDStr, 10, 64)
	fmt.Println("By admin: ", userID)
	total, err := h.service.GetUserTotalAssets(r.Context(), userID)
	if err != nil {
		http.Error(w, "failed", 500)
		return
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"userID":      userID,
		"totalAssets": total,
	})
}

func (h *Handler) GetUserTotalAssets(w http.ResponseWriter, r *http.Request) {
	userIDFromCtx := r.Context().Value("userID").(int64)
	userTotalAssets, error := h.service.GetUserTotalAssets(r.Context(), userIDFromCtx)
	if error != nil {
		http.Error(w, `{"error": "Failed to get total user assets"}`, http.StatusInternalServerError)
		fmt.Println(error)
	}
	response := map[string]interface{}{
		"totalAssets": userTotalAssets,
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func (h *Handler) DeleteUser(w http.ResponseWriter, r *http.Request) {
	userIDStr := r.URL.Query().Get("user_id")
	if userIDStr == "" {
		http.Error(w, `{"error": "user_id is required"}`, http.StatusBadRequest)
		return
	}

	userID, err := strconv.ParseInt(userIDStr, 10, 64)
	if err != nil {
		http.Error(w, `{"error": "Invalid user ID"}`, http.StatusBadRequest)
		return
	}
	if err := h.service.DeleteUser(r.Context(), userID); err != nil {
		http.Error(w, err.Error(), http.StatusNotFound)
		return
	}

	w.WriteHeader(http.StatusOK)
	w.Write([]byte(`{"message": "User deleted"}`))
}

func (h *Handler) DeletePair(w http.ResponseWriter, r *http.Request) {
	pairIDStr := r.URL.Query().Get("pair_id")
	if pairIDStr == "" {
		http.Error(w, `{"error": "pair_id is required"}`, http.StatusBadRequest)
		return
	}

	pairID, err := strconv.ParseInt(pairIDStr, 10, 64)
	if err != nil {
		http.Error(w, `{"error": "Invalid pair ID"}`, http.StatusBadRequest)
		return
	}
	if err := h.service.DeletePair(r.Context(), pairID); err != nil {
		http.Error(w, err.Error(), http.StatusNotFound)
		return
	}

	w.WriteHeader(http.StatusOK)
	w.Write([]byte(`{"message": "User deleted"}`))
}

func (h *Handler) CheckUserExists(w http.ResponseWriter, r *http.Request) {
	var req CheckUserExistsRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid JSON: "+err.Error(), http.StatusBadRequest)
		return
	}
	id, err := h.service.CheckUserExists(r.Context(), req.Login, req.Password)
	w.Header().Set("Content-Type", "application/json")
	if err != nil {

		if err == sql.ErrNoRows {
			w.WriteHeader(http.StatusNotFound)
			json.NewEncoder(w).Encode(map[string]interface{}{
				"success": false,
				"error":   "User not found",
				"message": "Invalid credentials",
			})
			return
		}
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]interface{}{
			"success": false,
			"error":   "Internal server error",
			"message": err.Error(),
		})
		return
	}
	json.NewEncoder(w).Encode(map[string]interface{}{
		"success": true,
		"id":      id,
		"message": "Login successful",
	})
}

func createToken(userID int64, login string, role string) (string, error) {
	claims := jwt.MapClaims{
		"user_id": userID,
		"login":   login,
		"role":    role,
		"exp":     time.Now().Add(24 * time.Hour).Unix(),
		"iat":     time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(jwtSecret)
}

func (h *Handler) SearchUser(w http.ResponseWriter, r *http.Request) {
	idStr := r.URL.Query().Get("user_id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	user, err := h.service.SearchUser(r.Context(), id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusNotFound)
		return
	}

	response := UserResponse{
		ID:       user.ID,
		Username: user.Username,
		Login:    user.Login,
		Role:     user.Role,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func (h *Handler) SearchPair(w http.ResponseWriter, r *http.Request) {
	idStr := r.URL.Query().Get("search_query")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		http.Error(w, "Invalid pair ID", http.StatusBadRequest)
		return
	}

	pair, err := h.service.SearchPair(r.Context(), id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusNotFound)
		return
	}

	response := PairResponse{
		ID:        pair.ID,
		Name:      pair.Name,
		CreatedAt: pair.CreatedAt,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func (h *Handler) GetPairs(w http.ResponseWriter, r *http.Request) {
	pairs, err := h.service.GetPairs(r.Context())
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	var pairsResponse []PairResponse
	for _, pair := range pairs {
		pairsResponse = append(pairsResponse, PairResponse{
			ID:        pair.ID,
			Name:      pair.Name,
			CreatedAt: pair.CreatedAt,
		})
	}
	response := map[string]interface{}{
		"pairs": pairsResponse,
		"total": len(pairs),
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func hashPassword(password string) string {
	hash := sha256.Sum256([]byte(password))
	return hex.EncodeToString(hash[:])
}

func (h *Handler) LoginHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req LoginUserRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	id, err := h.service.CheckUserExists(r.Context(), req.Login, req.Password)
	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "UserNotFound", http.StatusUnauthorized)
			return
		}
		fmt.Println("vot tut, ", err)
		http.Error(w, "Invalid credentials", http.StatusUnauthorized)
		return
	}

	user, err := h.service.GetUser(r.Context(), id)
	if err != nil {
		http.Error(w, "Failed to find user", http.StatusInternalServerError)
	}
	fmt.Println("Users password ", user.Password)
	if user.Password != hashPassword(req.Password) {
		http.Error(w, "Invalid credentials", http.StatusUnauthorized)
		return
	}

	token, err := createToken(user.ID, user.Login, user.Role)
	if err != nil {
		http.Error(w, "Error creating token", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "Logged in successfully",
		"token":   token,
		"user": UserResponse{
			ID:       user.ID,
			Login:    user.Login,
			Username: user.Username,
			Role:     user.Role,
		},
	})
}

func (h *Handler) RegisterUser(w http.ResponseWriter, r *http.Request) {
	var req RegisterUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid JSON: "+err.Error(), http.StatusBadRequest)
		return
	}
	newUser, err := h.service.RegisterUser(r.Context(), req.Login, req.UserName, req.Password)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	var token string
	token, err = createToken(newUser.ID, newUser.Login, newUser.Role)
	if err != nil {
		http.Error(w, "Error creating token", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)

	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "User registered successfully",
		"token":   token,
		"user":    newUser,
	})

}

func (h *Handler) AddPair(w http.ResponseWriter, r *http.Request) {
	var req CreatePairRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid JSON: "+err.Error(), http.StatusBadRequest)
		return
	}
	if req.FirstName == "" || req.SecondName == "" {
		http.Error(w, "Name is required", http.StatusBadRequest)
		return
	}
	pair, err := h.service.AddPair(r.Context(), req.FirstName, req.SecondName)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	response := PairResponse{
		ID:   pair.ID,
		Name: pair.Name,
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(response)
}

func (h *Handler) UpdateUser(w http.ResponseWriter, r *http.Request) {
	var req UpdateUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid JSON"+err.Error(), http.StatusBadRequest)
		return
	}

	if err := h.service.UpdateUser(r.Context(), req.ID, req.Login, req.Username); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(`{"message": "User updated"}`))
}

func (h *Handler) AddLiquidity(w http.ResponseWriter, r *http.Request) {
	var req UpdatePairRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid JSON: "+err.Error(), http.StatusBadRequest)
		return
	}
	if err := h.service.UpdatePair(r.Context(), req.ID, req.FirstAmount, req.SecondAmount); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(`{"message": "Pair updated"}`))
}

func (h *Handler) GetPairsByAsset(w http.ResponseWriter, r *http.Request) {
	asset := r.URL.Query().Get("asset")
	if asset == "" {
		http.Error(w, "Invalid pair ID", http.StatusBadRequest)
		return
	}

	pairs, err := h.service.GetPairsByAsset(r.Context(), asset)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	var pairsResponse []PairResponse
	for _, pair := range pairs {
		pairsResponse = append(pairsResponse, PairResponse{
			ID:        pair.ID,
			Name:      pair.Name,
			CreatedAt: pair.CreatedAt,
		})
	}
	response := map[string]interface{}{
		"pairs": pairsResponse,
		"total": len(pairs),
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func (h *Handler) GetPrice(w http.ResponseWriter, r *http.Request) {
	pairIDStr := r.PathValue("id")

	amountStr := r.URL.Query().Get("amount")
	amount64, err := strconv.ParseFloat(amountStr, 64)
	amount32 := float32(amount64)
	if err != nil {
		http.Error(w, `{"error": "Invalid amount"}`, http.StatusBadRequest)
		return
	}

	pairID, err := strconv.ParseInt(pairIDStr, 10, 64)
	if err != nil {
		http.Error(w, `{"error": "Invalid pair ID"}`, http.StatusBadRequest)
		return
	}

	price, amountToSpend, err := h.service.CalculatePrice(r.Context(), pairID, amount32)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error": "%s"}`, err.Error()), http.StatusBadRequest)
		return
	}
	fmt.Println("Amount to spend: ", amountToSpend)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"pair_id": pairID,
		"total":   amountToSpend,
		"price":   price,
	})

}

func (h *Handler) GetSellPrice(w http.ResponseWriter, r *http.Request) {
	pairIDStr := r.PathValue("id")

	amountStr := r.URL.Query().Get("amount")
	amount64, err := strconv.ParseFloat(amountStr, 64)
	amount32 := float32(amount64)
	if err != nil {
		http.Error(w, `{"error": "Invalid amount"}`, http.StatusBadRequest)
		return
	}

	pairID, err := strconv.ParseInt(pairIDStr, 10, 64)
	if err != nil {
		http.Error(w, `{"error": "Invalid pair ID"}`, http.StatusBadRequest)
		return
	}

	price, amountToReceive, err := h.service.CalculateSellPrice(r.Context(), pairID, amount32)
	if err != nil {
		http.Error(w, fmt.Sprintf(`{"error": "%s"}`, err.Error()), http.StatusBadRequest)
		return
	}
	fmt.Println("Amount of quote asset to receive: ", amountToReceive)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"pair_id": pairID,
		"total":   amountToReceive,
		"price":   price,
	})
}

func (h *Handler) BuyAsset(w http.ResponseWriter, r *http.Request) {
	var buyReq BuyAssetRequest
	if err := json.NewDecoder(r.Body).Decode(&buyReq); err != nil {
		http.Error(w, "Invalid JSON: "+err.Error(), http.StatusBadRequest)
		return
	}

	userIDFromCtx := r.Context().Value("userID").(int64)
	if err := h.service.BuyAsset(r.Context(), userIDFromCtx, buyReq.PairID, buyReq.Amount); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
	w.Write([]byte(`{"message": "Asset purchased"}`))

}

func (h *Handler) SellAsset(w http.ResponseWriter, r *http.Request) {

	var sellReq SellAssetRequest
	userIDFromCtx := r.Context().Value("userID").(int64)
	if err := json.NewDecoder(r.Body).Decode(&sellReq); err != nil {
		http.Error(w, "Invalid JSON: "+err.Error(), http.StatusBadRequest)
		return
	}

	if err := h.service.SellAsset(r.Context(), userIDFromCtx, sellReq.PairID, sellReq.Amount); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
	w.Write([]byte(`{"message": "Asset purchased"}`))
}
