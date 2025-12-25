package repository

import (
	"context"
	"crypto/sha256"
	"cryptop/model"
	"database/sql"
	"encoding/hex"
	"errors"
	"fmt"
	"strings"

	_ "github.com/jackc/pgx/v5"
	"github.com/jmoiron/sqlx"
)

type UserRepository interface {
	GetUsers(ctx context.Context) ([]*model.User, error)
	GetUser(ctx context.Context, id int64) (*model.User, error)
	GetPairs(ctx context.Context) ([]*model.Pair, error)
	GetUserAssets(ctx context.Context, userID int64) ([]*model.Asset, error)
	GetUserTotalAssets(ctx context.Context, userID int64) (float32, error)
	DeleteUser(ctx context.Context, userID int64) error
	DeletePair(ctx context.Context, pairID int64) error
	SearchUser(ctx context.Context, userID int64) (*model.User, error)
	SearchPair(ctx context.Context, pairId int64) (*model.Pair, error)
	SearchAsset(ctx context.Context, assetName string) int64
	AddPair(ctx context.Context, pair *model.Pair) (int64, error)
	UpdateUser(ctx context.Context, user *model.User) error
	UpdatePair(ctx context.Context, pair *model.Pair, firstAmount float32, secondAmount float32) error
	GetPairsByAsset(ctx context.Context, asset string) ([]*model.Pair, error)
	CheckUserExists(ctx context.Context, userID int64) error
	CheckPairExists(ctx context.Context, pairID int64) error
	GetAvailableAmount(ctx context.Context, assetID int64) (float32, error)
	GetBalanceAssetOne(ctx context.Context, userID int64, pairID int64) (float32, error)
	GetBalanceAssetTwo(ctx context.Context, userID int64, pairID int64) (float32, error)
	CheckLogin(ctx context.Context, login string) error
	CheckUsername(ctx context.Context, username string) error
	CreateWallet(ctx context.Context) (int64, error)
	CreateUser(ctx context.Context, user *model.User, password string, walletID int64) error
	CheckUserExistsLogin(ctx context.Context, login string, password string) (int64, error)
	GetAssetsIdsByPairId(ctx context.Context, pairID int64) (int64, int64, error)
	GetWalletIdByUserId(ctx context.Context, userID int64) (int64, error)
	DecreaseQuoteAsset(ctx context.Context, amountToWithdraw float32, walletID int64, assetID int64) error
	IncreaseQuoteAsset(ctx context.Context, amountToReceive float32, walletID int64, assetID int64) error
	DecreaseQuoteAssetInPool(ctx context.Context, amountToDecrease float32, quoteAssetID int64) error
	IncreaseBaseAsset(ctx context.Context, amountToBuy float32, walletID, assetID int64) error
	DecreaseBaseAsset(ctx context.Context, amountToSell float32, walletID, assetID int64) error
	CreateBaseAssetEntryAndIncrease(ctx context.Context, amountToBuy float32, walletID, assetID int64) error
	CreateQuoteAssetEntryAndIncrease(ctx context.Context, anountToGet float32, walletID, assetID int64) error
	DecreaseBaseAssetInPool(ctx context.Context, amountToWithdraw float32, baseAssetID int64) error
	IncreaseBaseAssetInPool(ctx context.Context, amountToIncrease float32, baseAssetID int64) error
	IncreaseQuoteAssetInPool(ctx context.Context, amountToIncrease float32, quoteAssetID int64) error
	UpdatePairLastUpdateInfo(ctx context.Context, pairID int64) error
        StartFillUp(ctx context.Context, asset string, walletID int64) error
	WithTx(tx *sqlx.Tx) UserRepository
}

type DBExecutor interface {
	ExecContext(ctx context.Context, query string, args ...any) (sql.Result, error)
	QueryxContext(ctx context.Context, query string, args ...any) (*sqlx.Rows, error)
	QueryRowxContext(ctx context.Context, query string, args ...any) *sqlx.Row
	SelectContext(ctx context.Context, dest any, query string, args ...any) error
}

type PostgresUserRepository struct {
	db DBExecutor
}

func NewRepository(db *sqlx.DB) UserRepository {
	return &PostgresUserRepository{db: db}
}

func (r *PostgresUserRepository) WithTx(tx *sqlx.Tx) UserRepository {
	return &PostgresUserRepository{db: tx}
}

func (r *PostgresUserRepository) UpdatePairLastUpdateInfo(ctx context.Context, pairID int64) error {
	query := `UPDATE pairs 
        SET updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
	`
	_, err := r.db.ExecContext(ctx, query, pairID)
	return err
}

func (r *PostgresUserRepository) DecreaseBaseAssetInPool(ctx context.Context, amountToWithdraw float32, baseAssetID int64) error {
	query := `UPDATE assets 
        SET amount = amount - $1
        WHERE id = $2
	`
	_, err := r.db.ExecContext(ctx, query, amountToWithdraw, baseAssetID)
	return err
}

func (r *PostgresUserRepository) StartFillUp(ctx context.Context, asset string, walletID int64) error {
	query := `
		INSERT INTO wallet_asset (asset_id, wallet_id, amount) VALUES ((SELECT id FROM assets WHERE name = $1), $2, 1000)
	`
	_, err := r.db.ExecContext(ctx, query, asset, walletID)
	return err
}

func (r *PostgresUserRepository) DecreaseQuoteAssetInPool(ctx context.Context, amountToDecrease float32, quoteAssetID int64) error {
	query := `UPDATE assets 
        SET amount = amount - $1
        WHERE id = $2
	`
	_, err := r.db.ExecContext(ctx, query, amountToDecrease, quoteAssetID)
	return err
}

func (r *PostgresUserRepository) IncreaseBaseAssetInPool(ctx context.Context, amountToIncrease float32, baseAssetID int64) error {
	query := `UPDATE assets 
        SET amount = amount + $1
        WHERE id = $2
	`
	_, err := r.db.ExecContext(ctx, query, amountToIncrease, baseAssetID)
	return err
}

func (r *PostgresUserRepository) IncreaseQuoteAssetInPool(ctx context.Context, amountToIncrease float32, quoteAssetID int64) error {
	query := `UPDATE assets 
        SET amount = amount + $1
        WHERE id = $2
	`
	_, err := r.db.ExecContext(ctx, query, amountToIncrease, quoteAssetID)
	return err
}

func (r *PostgresUserRepository) CreateBaseAssetEntryAndIncrease(ctx context.Context, amountToBuy float32, walletID, assetID int64) error {
	query := `INSERT INTO wallet_asset (asset_id, wallet_id, amount)
            VALUES ($1, $2, $3)`
	_, err := r.db.ExecContext(ctx, query, assetID, walletID, amountToBuy)
	return err
}

func (r *PostgresUserRepository) CreateQuoteAssetEntryAndIncrease(ctx context.Context, amountToGet float32, walletID, assetID int64) error {
	query := `INSERT INTO wallet_asset (asset_id, wallet_id, amount)
            VALUES ($1, $2, $3)`
	_, err := r.db.ExecContext(ctx, query, assetID, walletID, amountToGet)
	return err
}

func (r *PostgresUserRepository) IncreaseBaseAsset(ctx context.Context, amountToBuy float32, walletID, assetID int64) error {
	query := `UPDATE wallet_asset 
            SET amount = amount + $1 WHERE wallet_id = $2 AND asset_id = $3`
	_, err := r.db.ExecContext(ctx, query, amountToBuy, walletID, assetID)
	return err
}

func (r *PostgresUserRepository) DecreaseBaseAsset(ctx context.Context, amountToSell float32, walletID, assetID int64) error {
	query := `UPDATE wallet_asset 
            SET amount = amount - $1 WHERE wallet_id = $2 AND asset_id = $3`
	_, err := r.db.ExecContext(ctx, query, amountToSell, walletID, assetID)
	return err
}

func (r *PostgresUserRepository) DecreaseQuoteAsset(ctx context.Context, amountToWithdraw float32, walletID int64, assetID int64) error {
	query := `UPDATE wallet_asset 
        SET amount = amount - $1
        WHERE wallet_id = $2 AND asset_id = $3`
	_, err := r.db.ExecContext(ctx, query, amountToWithdraw, walletID, assetID)
	if err != nil {
		return err
	}
	return nil
}

func (r *PostgresUserRepository) IncreaseQuoteAsset(ctx context.Context, amountToReceive float32, walletID int64, assetID int64) error {
	query := `UPDATE wallet_asset 
        SET amount = amount + $1
        WHERE wallet_id = $2 AND asset_id = $3`
	_, err := r.db.ExecContext(ctx, query, amountToReceive, walletID, assetID)
	if err != nil {
		return err
	}
	return nil
}

func (r *PostgresUserRepository) GetWalletIdByUserId(ctx context.Context, userID int64) (int64, error) {
	query := `SELECT wallet_id FROM users WHERE id = $1`
	var walletID int64
	err := r.db.QueryRowxContext(ctx, query, userID).Scan(&walletID)
	if err != nil {
		return 0, err
	}
	return walletID, nil
}

func (r *PostgresUserRepository) GetAssetsIdsByPairId(ctx context.Context, pairID int64) (int64, int64, error) {
	query := `SELECT asset_one, asset_two FROM pairs WHERE id = $1`
	var assetOneID, assetTwoID int64
	err := r.db.QueryRowxContext(ctx, query, pairID).Scan(&assetOneID, &assetTwoID)
	if err != nil {
		return 0, 0, err
	}
	return assetOneID, assetTwoID, nil
}

func (r *PostgresUserRepository) GetBalanceAssetOne(ctx context.Context, userID int64, pairID int64) (float32, error) {
	query := `
		SELECT amount FROM wallet_asset WHERE asset_id = (SELECT asset_one FROM pairs WHERE id = $1) AND wallet_id = (SELECT wallet_id FROM users WHERE id = $2)
	`
	var balance float32
	err := r.db.QueryRowxContext(ctx, query, pairID, userID).Scan(&balance)
	if err != nil {
		return 0, err
	}
	return balance, nil
}

func (r *PostgresUserRepository) CheckUserExistsLogin(ctx context.Context, login string, password string) (int64, error) {
	query := `SELECT EXISTS (SELECT 1 FROM users where login = $1)`
	var success bool
	err := r.db.QueryRowxContext(ctx, query, login).Scan(&success)
	if err != nil {
		return 0, fmt.Errorf("failed to check if login already taken: %w", err)
	}
	if !success {
		return 0, sql.ErrNoRows
	}
	var id int64
	query = `SELECT id FROM users WHERE login = $1`
	err = r.db.QueryRowxContext(ctx, query, login).Scan(&id)
	if err != nil {
		return 0, err
	}
	return id, nil
}

func (r *PostgresUserRepository) CheckLogin(ctx context.Context, login string) error {
	query := `
		SELECT EXISTS(SELECT 1 FROM users WHERE login = $1)
	`
	var loginAlreadyTaken bool
	err := r.db.QueryRowxContext(ctx, query, login).Scan(&loginAlreadyTaken)
	if err != nil {
		return fmt.Errorf("failed to check if login already taken: %w", err)
	}

	if loginAlreadyTaken {
		return fmt.Errorf("login %s is taken", login)
	}
	return nil
}

func (r *PostgresUserRepository) CheckUsername(ctx context.Context, username string) error {
	query := `
		SELECT EXISTS(SELECT 1 FROM users WHERE username = $1)
	`
	var usernameAlreadyTaken bool
	err := r.db.QueryRowxContext(ctx, query, username).Scan(&usernameAlreadyTaken)
	if err != nil {
		return fmt.Errorf("failed to check if username already taken: %w", err)
	}

	if usernameAlreadyTaken {
		return fmt.Errorf("username %s is taken", username)
	}
	return nil
}

func (r *PostgresUserRepository) CreateWallet(
	ctx context.Context,
) (int64, error) {

	var walletID int64
	err := r.db.
		QueryRowxContext(ctx,
			`INSERT INTO wallets (address)
			 VALUES (gen_random_uuid()::text)
			 RETURNING id`,
		).
		Scan(&walletID)

	return walletID, err
}

func hashPassword(password string) string {
	hash := sha256.Sum256([]byte(password))
	return hex.EncodeToString(hash[:])
}

func (r *PostgresUserRepository) CreateUser(
	ctx context.Context,
	user *model.User,
	password string,
	walletID int64,
) error {

	query := `
		INSERT INTO users (username, login, role, password, wallet_id)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id
	`

	return r.db.
		QueryRowxContext(
			ctx,
			query,
			user.Username,
			user.Login,
			"user",
			hashPassword(password),
			walletID,
		).
		Scan(&user.ID)
}

func (r *PostgresUserRepository) GetBalanceAssetTwo(ctx context.Context, userID int64, pairID int64) (float32, error) {
	query := `
		SELECT amount FROM wallet_asset WHERE asset_id = (SELECT asset_two FROM pairs WHERE id = $1) AND wallet_id = (SELECT wallet_id FROM users WHERE id = $2)
	`
	var balance float32
	err := r.db.QueryRowxContext(ctx, query, pairID, userID).Scan(&balance)
	if err != nil {
		return 0, err
	}
	return balance, nil

}

func (r *PostgresUserRepository) GetAvailableAmount(ctx context.Context, assetID int64) (float32, error) {
	var amount float32
	query := `SELECT amount FROM assets WHERE id = $1`
	err := r.db.QueryRowxContext(ctx, query, assetID).Scan(&amount)
	if err != nil {
		return -1, err
	}
	return amount, nil

}

func (r *PostgresUserRepository) CheckUserExists(ctx context.Context, userID int64) error {
	var userExists bool
	err := r.db.QueryRowxContext(ctx,
		"SELECT EXISTS(SELECT 1 FROM users WHERE id = $1)",
		userID,
	).Scan(&userExists)
	if err != nil {
		return fmt.Errorf("failed to check user existence: %w", err)
	}

	if !userExists {
		return fmt.Errorf("user with id %d does not exist", userID)
	}
	return nil
}

func (r *PostgresUserRepository) CheckPairExists(ctx context.Context, pairID int64) error {
	var pairExists bool
	err := r.db.QueryRowxContext(ctx,
		"SELECT EXISTS(SELECT 1 FROM pairs WHERE id = $1)",
		pairID,
	).Scan(&pairExists)
	if err != nil {
		return fmt.Errorf("failed to check pair existence: %w", err)
	}

	if !pairExists {
		return fmt.Errorf("pair with id %d does not exist", pairID)
	}
	return nil
}

func (r *PostgresUserRepository) GetUsers(ctx context.Context) ([]*model.User, error) {
	query := `
		SELECT id, username, login, role, created_at, updated_at
		FROM users
		ORDER BY id
	`
	var users []*model.User
	err := r.db.SelectContext(ctx, &users, query)
	if err != nil {
		return nil, err
	}
	return users, nil
}

func (r *PostgresUserRepository) GetUser(ctx context.Context, id int64) (*model.User, error) {
	query := `
		SELECT id, username, login, password, role, password
		FROM users
		WHERE id = $1
	`
	user := &model.User{}
	err := r.db.QueryRowxContext(ctx, query, id).Scan(&user.ID, &user.Username, &user.Login, &user.Password, &user.Role, &user.Password)
	if err != nil {
		return nil, err
	}
	return user, nil
}

func (r *PostgresUserRepository) GetPairs(ctx context.Context) ([]*model.Pair, error) {
	query := `
		SELECT id, name, created_at, updated_at
		FROM pairs
		ORDER BY id
	`
	var pairs []*model.Pair
	err := r.db.SelectContext(ctx, &pairs, query)
	if err != nil {
		return nil, err
	}
	return pairs, nil
}

func (r *PostgresUserRepository) GetPairsByAsset(ctx context.Context, asset string) ([]*model.Pair, error) {
	query := `SELECT p.id, p.name FROM pairs p JOIN assets a ON p.asset_one = a.id WHERE a.name = $1 ORDER BY id`
	var pairs []*model.Pair
	err := r.db.SelectContext(ctx, &pairs, query, asset)
	if err != nil {
		return nil, err
	}
	return pairs, nil
}

func (r *PostgresUserRepository) GetUserAssets(ctx context.Context, userID int64) ([]*model.Asset, error) {
	query :=
		`
		SELECT a.name, wa.amount
		FROM assets a JOIN wallet_asset wa
		ON a.id = wa.asset_id
		WHERE wa.wallet_id = (SELECT id from wallets where id = $1)
	`
	var userAssets []*model.Asset
	err := r.db.SelectContext(ctx, &userAssets, query, userID)
	if err != nil {
		return nil, err
	}
	return userAssets, nil
}

func (r *PostgresUserRepository) GetUserTotalAssets(ctx context.Context, userID int64) (float32, error) {
	query :=
		`
		SELECT COALESCE(
    SUM(
        wa.amount *
        COALESCE((SELECT amount FROM assets WHERE name = 'USDT'), 0)
        / a.amount
    ),
    0
) FROM wallet_asset wa JOIN assets a
		ON a.id = wa.asset_id WHERE wa.wallet_id = (SELECT wallet_id FROM users WHERE id = $1);
	`
	var totalAssets float32
	err := r.db.QueryRowxContext(ctx, query, userID).Scan(&totalAssets)
	if err != nil {
		return 0, err
	}
	return totalAssets, nil
}

func (r *PostgresUserRepository) DeleteUser(ctx context.Context, userID int64) error {
	query :=
		`
		DELETE FROM users WHERE id = $1
	`
	result, err := r.db.ExecContext(ctx, query, userID)
	if err != nil {
		return err
	}
	rowsAffected, err := result.RowsAffected()

	if rowsAffected == 0 {
		return errors.New("User not found")
	}
	return nil
}

func (r *PostgresUserRepository) SearchAsset(ctx context.Context, assetName string) int64 {
	query := `SELECT id FROM assets WHERE name = $1`
	var assetID int64
	err := r.db.QueryRowxContext(ctx, query, assetName).Scan(&assetID)
	if err != nil {
		if err.Error() == "sql: no rows in result set" {
			return 0
		}
		return 0
	}
	return assetID
}

func (r *PostgresUserRepository) SearchUser(ctx context.Context, userID int64) (*model.User, error) {
	query :=
		`
		SELECT id, username, role, login FROM users WHERE id = $1
	`
	user := &model.User{}
	err := r.db.QueryRowxContext(ctx, query, userID).Scan(&user.ID, &user.Username, &user.Role, &user.Login)
	if err != nil {
		if err.Error() == "sql: no rows in result set" {
			return nil, errors.New("user not found")
		}
		return nil, err
	}
	return user, nil
}

func (r *PostgresUserRepository) SearchPair(ctx context.Context, pairID int64) (*model.Pair, error) {
	query :=
		`
		SELECT id, name, asset_one, asset_two FROM pairs WHERE id = $1
	`
	pair := &model.Pair{}
	err := r.db.QueryRowxContext(ctx, query, pairID).Scan(
		&pair.ID,
		&pair.Name,
		&pair.FirstAssetID,
		&pair.SecondAssetID,
	)
	if err != nil {
		if err.Error() == "sql: no rows in result set" {
			return nil, errors.New("pair not found")
		}
		return nil, err
	}
	return pair, nil
}

func (r *PostgresUserRepository) DeletePair(ctx context.Context, pairID int64) error {
	query :=
		`
		DELETE FROM pairs WHERE id = $1
	`
	result, err := r.db.ExecContext(ctx, query, pairID)
	if err != nil {
		return err
	}
	rowsAffected, err := result.RowsAffected()

	if rowsAffected == 0 {
		return errors.New("Pair not found")
	}
	return nil
}

func (r *PostgresUserRepository) AddPair(ctx context.Context, pair *model.Pair) (int64, error) {
	parts := strings.Split(pair.Name, "/")
	var firstAssetName, secondAssetName string
	if len(parts) == 2 {
		firstAssetName = parts[0]
		secondAssetName = parts[1]

	} else {
		return 0, errors.New("Invalid pair format")
	}

	if pair.FirstAssetID == 0 {
		query := `INSERT INTO assets (name, amount) VALUES ($1, $2) RETURNING id`
		err := r.db.QueryRowxContext(ctx, query, firstAssetName, 0.0).Scan(&pair.FirstAssetID)
		if err != nil {
			return 0, err
		}
	}
	if pair.SecondAssetID == 0 {
		query := `INSERT INTO assets (name, amount) VALUES ($1, $2) RETURNING id`
		err := r.db.QueryRowxContext(ctx, query, secondAssetName, 0.0).Scan(&pair.SecondAssetID)
		if err != nil {
			return 0, err
		}
	}
	query := `INSERT INTO pairs (name, asset_one, asset_two) VALUES ($1, $2, $3) RETURNING id`
	err := r.db.QueryRowxContext(ctx, query, pair.Name, pair.FirstAssetID, pair.SecondAssetID).Scan(&pair.ID)
	if err != nil {
		return 0, err
	}
	return pair.ID, nil

}

func (r *PostgresUserRepository) UpdatePair(
	ctx context.Context,
	pair *model.Pair,
	firstAmount, secondAmount float32,
) error {

	firstQuery := `
        UPDATE assets 
        SET amount = amount + $1 
        WHERE id = (
            SELECT asset_one FROM pairs WHERE id = $2
        )
        RETURNING amount
    `
	var newFirstAmount float32
	if err := r.db.QueryRowxContext(ctx, firstQuery, firstAmount, pair.ID).Scan(&newFirstAmount); err != nil {
		return fmt.Errorf("failed to update first asset: %w", err)
	}

	secondQuery := `
        UPDATE assets 
        SET amount = amount + $1 
        WHERE id = (
            SELECT asset_two FROM pairs WHERE id = $2
        )
        RETURNING amount
    `
	var newSecondAmount float32
	if err := r.db.QueryRowxContext(ctx, secondQuery, secondAmount, pair.ID).Scan(&newSecondAmount); err != nil {
		return fmt.Errorf("failed to update second asset: %w", err)
	}

	updatePairQuery := `
        UPDATE pairs 
        SET updated_at = NOW() 
        WHERE id = $1
    `
	if _, err := r.db.ExecContext(ctx, updatePairQuery, pair.ID); err != nil {
		return fmt.Errorf("failed to update pair timestamp: %w", err)
	}

	return nil
}

func (r *PostgresUserRepository) UpdateUser(ctx context.Context, user *model.User) error {
	query := `UPDATE users SET login = $1, username = $2, updated_at = CURRENT_TIMESTAMP
		WHERE id = $3`
	result, err := r.db.ExecContext(ctx, query,
		user.Login,
		user.Username,
		user.ID,
	)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return errors.New("User not found")
	}

	return nil
}
