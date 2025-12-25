package main

import (
	"context"
	"crypto/sha256"
	"cryptop/handler"
	"cryptop/repository"
	"cryptop/service"
	"encoding/hex"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/jmoiron/sqlx"
	"github.com/rs/cors"
)

var jwtSecret = []byte(os.Getenv("JWT_SECRET"))

type TemplateData struct {
	Title       string
	CurrentTime string
	Greeting    string
	Admin       struct {
		ID       int
		Username string
		Role     string
		Login    string
	}
	Users []struct {
		ID       int
		Username string
		Login    string
		Role     string
	}
	Pairs []struct {
		ID   int
		Name string
	}
	SearchResults []struct {
		ID       int
		Username string
		Login    string
		Role     string
	}
	SearchQuery string
}

type PageData struct {
	Title       string
	CurrentTime string
	Users       []User
	Pairs       []Pair
}

type User struct {
	ID       int
	Username string
	Login    string
	Role     string
}

type Pair struct {
	ID   int
	Name string
}

func jwtAuthMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			http.Error(w, "Missing authorization header", http.StatusUnauthorized)
			return
		}

		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || parts[0] != "Bearer" {
			http.Error(w, "Invalid authorization header format", http.StatusUnauthorized)
			return
		}

		tokenString := parts[1]

		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
			}
			return jwtSecret, nil
		})

		if err != nil {
			http.Error(w, "Invalid token: "+err.Error(), http.StatusUnauthorized)
			return
		}

		if !token.Valid {
			http.Error(w, "Invalid token", http.StatusUnauthorized)
			return
		}

		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			http.Error(w, "Invalid token claims", http.StatusUnauthorized)
			return
		}

		userIDFloat := claims["user_id"].(float64)
		userID := int64(userIDFloat)
		ctx := context.WithValue(r.Context(), "userID", userID)
		ctx = context.WithValue(ctx, "login", claims["login"].(string))
		ctx = context.WithValue(ctx, "role", claims["role"].(string))
		next(w, r.WithContext(ctx))
	}
}

func requireRole(role string, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Context().Value("role") != role {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
		next(w, r)
	}
}

func hashPassword(password string) string {
	hash := sha256.Sum256([]byte(password))
	return hex.EncodeToString(hash[:])
}

func main() {
	dsn := "postgres://admin:Admin123!@postgres:5432/backend-db?sslmode=disable"
	db, err := sqlx.Connect("pgx", dsn)
	if err != nil {
		log.Fatalf("❌ Failed to connect to database: %v", err)
	}
	defer db.Close()

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)
	db.SetConnMaxLifetime(5 * time.Minute)
	db.SetConnMaxIdleTime(1 * time.Minute)

	log.Println("✅ Connected to PostgreSQL with sqlx!")

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := db.PingContext(ctx); err != nil {
		log.Fatalf("❌ Cannot ping database: %v", err)
	}

	mux := http.NewServeMux()
	repo := repository.NewRepository(db)
	service := service.NewService(repo, db)
	handler := handler.NewHandler(service)

	mux.Handle("/static/", http.StripPrefix("/static/", http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasSuffix(r.URL.Path, ".css") {
			w.Header().Set("Content-Type", "text/css")
		} else if strings.HasSuffix(r.URL.Path, ".js") {
			w.Header().Set("Content-Type", "application/javascript")
		}
		http.FileServer(http.Dir("static")).ServeHTTP(w, r)
	})))

	if err != nil {
		log.Fatal("Failed to initialize database:", err)
	}
	defer db.Close()

	mux.HandleFunc("/api/search-pair/", handler.SearchPair)
	mux.HandleFunc("/api/delete-user/", handler.DeleteUser)
	mux.HandleFunc("/api/pairs", handler.GetPairs)
	mux.HandleFunc("/api/users", handler.GetUsers)
	mux.HandleFunc("/api/user", jwtAuthMiddleware(handler.GetUserAssets))
	mux.HandleFunc("/api/user-total-assets", jwtAuthMiddleware(handler.GetUserTotalAssets))
	mux.HandleFunc(
		"/api/admin/users/",
		jwtAuthMiddleware(
			requireRole("admin", handler.GetUserAssetsByAdmin),
		),
	)
	mux.HandleFunc("/api/search-user", handler.SearchUser)
	mux.HandleFunc("/api/delete-pair/", handler.DeletePair)
	mux.HandleFunc("/api/add-pair", handler.AddPair)
	mux.HandleFunc("/api/update-user", handler.UpdateUser)
	mux.HandleFunc("/api/add-liquidity", handler.AddLiquidity)
	mux.HandleFunc("/api/buy-asset", jwtAuthMiddleware(handler.BuyAsset))
	mux.HandleFunc("/api/sell-asset", jwtAuthMiddleware(handler.SellAsset))
	mux.HandleFunc("/api/pairs-by-asset", handler.GetPairsByAsset)
	mux.HandleFunc("/api/pairs/{id}/price", handler.GetPrice)
	mux.HandleFunc("/api/pairs/{id}/sell-price", handler.GetSellPrice)
	mux.HandleFunc("/api/register", handler.RegisterUser)
	mux.HandleFunc("/api/user-exists", handler.CheckUserExists)
	mux.HandleFunc("/api/login", handler.LoginHandler)

	c := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://158.160.181.151", "http://158.160.181.151:8080"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Authorization", "Content-Type"},
		AllowCredentials: true,
		Debug:            true,
	})
	routeHandler := c.Handler(mux)

	fmt.Println("Server starting on http://localhost:8081")
	fmt.Println("Open http://localhost:8081/ in your browser")
	fmt.Println("password: ", hashPassword("lp_pass"))
	if err := http.ListenAndServe(":8081", routeHandler); err != nil {
		log.Fatal("Server error:", err)
	}
}
