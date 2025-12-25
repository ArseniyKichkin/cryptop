package service

import (
	"context"
	"cryptop/model"
	"cryptop/repository"
	"database/sql"
	"fmt"

	"github.com/jmoiron/sqlx"
)

type Service struct {
	repo repository.UserRepository
	db   *sqlx.DB
}

func NewService(repo repository.UserRepository, db *sqlx.DB) *Service {
	return &Service{repo: repo, db: db}
}

func (s *Service) GetUsers(ctx context.Context) ([]*model.User, error) {
	return s.repo.GetUsers(ctx)
}

func (s *Service) GetUser(ctx context.Context, id int64) (*model.User, error) {
	return s.repo.GetUser(ctx, id)
}

func (s *Service) GetPairs(ctx context.Context) ([]*model.Pair, error) {
	return s.repo.GetPairs(ctx)
}

func (s *Service) GetPairsByAsset(ctx context.Context, asset string) ([]*model.Pair, error) {
	return s.repo.GetPairsByAsset(ctx, asset)
}

func (s *Service) GetUserAssets(ctx context.Context, userID int64) ([]*model.Asset, error) {
	return s.repo.GetUserAssets(ctx, userID)
}

func (s *Service) CheckUserExists(ctx context.Context, login string, password string) (int64, error) {
	return s.repo.CheckUserExistsLogin(ctx, login, password)
}

func (s *Service) GetUserTotalAssets(ctx context.Context, userID int64) (float32, error) {
	return s.repo.GetUserTotalAssets(ctx, userID)
}

func (s *Service) DeleteUser(ctx context.Context, userID int64) error {
	return s.repo.DeleteUser(ctx, userID)
}

func (s *Service) SearchUser(ctx context.Context, userID int64) (*model.User, error) {
	return s.repo.SearchUser(ctx, userID)
}

func (s *Service) SearchPair(ctx context.Context, pairID int64) (*model.Pair, error) {
	return s.repo.SearchPair(ctx, pairID)
}

func (s *Service) DeletePair(ctx context.Context, pairID int64) error {
	return s.repo.DeletePair(ctx, pairID)
}

func (s *Service) CalculatePrice(
	ctx context.Context,
	pairID int64,
	amountToBuy float32,
) (float32, float32, error) {

	pair, err := s.repo.SearchPair(ctx, pairID)
	if err != nil {
		return 0, 0, fmt.Errorf("failed to get pair: %w", err)
	}

	x, err := s.repo.GetAvailableAmount(ctx, pair.FirstAssetID)
	if err != nil {
		return 0, 0, fmt.Errorf("failed to get first asset balance: %w", err)
	}

	y, err := s.repo.GetAvailableAmount(ctx, pair.SecondAssetID)
	if err != nil {
		return 0, 0, fmt.Errorf("failed to get second asset balance: %w", err)
	}

	if x <= 0 || y <= 0 {
		return 0, 0, fmt.Errorf("В пуле не достаточно ликвидности")
	}

	k := x * y

	if amountToBuy >= x {
		return 0, 0, fmt.Errorf("В пуле нет столько базового актива")
	}

	deltaX := amountToBuy
	deltaY := k/(x-deltaX) - y

	pricePerUnit := deltaY / deltaX

	return pricePerUnit, deltaY, nil
}

func (s *Service) CalculateSellPrice(
	ctx context.Context,
	pairID int64,
	amountToSell float32,
) (float32, float32, error) {
	pair, err := s.repo.SearchPair(ctx, pairID)
	if err != nil {
		return 0, 0, fmt.Errorf("failed to get pair: %w", err)
	}

	x, err := s.repo.GetAvailableAmount(ctx, pair.FirstAssetID)
	if err != nil {
		return 0, 0, fmt.Errorf("failed to get first asset balance: %w", err)
	}

	y, err := s.repo.GetAvailableAmount(ctx, pair.SecondAssetID)
	if err != nil {
		return 0, 0, fmt.Errorf("failed to get second asset balance: %w", err)
	}

	if x <= 0 || y <= 0 {
		return 0, 0, fmt.Errorf("pool has insufficient liquidity")
	}

	k := x * y

	deltaX := amountToSell
	deltaY := -k/(x+deltaX) + y

	pricePerUnit := deltaY / deltaX

	return pricePerUnit, deltaY, nil
}

func (s *Service) BuyAsset(ctx context.Context, userID int64, pairID int64, amountToBuy float32) error {
	tx, err := s.db.BeginTxx(ctx, nil)

	if err != nil {
		return err
	}

	defer func() {
		if p := recover(); p != nil {
			tx.Rollback()
			panic(p)
		} else if err != nil {
			tx.Rollback()
		}
	}()

	repo := s.repo.(*repository.PostgresUserRepository).WithTx(tx)

	var assetOneID, assetTwoID int64
	err = repo.CheckUserExists(ctx, userID)

	if err != nil {
		return err
	}
	err = repo.CheckPairExists(ctx, pairID)

	if err != nil {
		return err
	}
	assetOneID, assetTwoID, err = repo.GetAssetsIdsByPairId(ctx, pairID)
	if err != nil {
		if err == sql.ErrNoRows {
			return fmt.Errorf("Pair with ID %d does not exist", pairID)
		}
		return err
	}

	var walletID int64
	walletID, err = repo.GetWalletIdByUserId(ctx, userID)

	if err != nil {
		if err == sql.ErrNoRows {
			return fmt.Errorf("User with ID %d does not exist", userID)
		}
		return err
	}

	var availableAssetToBuyAmount float32
	availableAssetToBuyAmount, err = repo.GetAvailableAmount(ctx, assetOneID)

	if err != nil {
		return fmt.Errorf("failed to check asset availability: %w", err)
	}

	if amountToBuy > availableAssetToBuyAmount {
		return fmt.Errorf("Not enough liquidity in pool")
	}

	_, amountToSpend, err := s.CalculatePrice(ctx, pairID, amountToBuy)
	if err != nil {
		return err
	}

	var availableAmountOfQouteAsset float32
	availableAmountOfQouteAsset, err = repo.GetBalanceAssetTwo(ctx, userID, pairID)
	if err != nil {
		return err
	}

	if amountToSpend > availableAmountOfQouteAsset {
		return fmt.Errorf("Not enough balance: user %d has %.2f, but %.2f is required", userID, availableAmountOfQouteAsset, amountToSpend)
	}

	err = repo.DecreaseQuoteAsset(ctx, amountToSpend, walletID, assetTwoID)
	if err != nil {
		return fmt.Errorf("Failed to decrease quote asset: %w", err)
	}

	_, err = repo.GetBalanceAssetOne(ctx, userID, pairID)
	switch err {
	case nil:
		error := repo.IncreaseBaseAsset(ctx, amountToBuy, walletID, assetOneID)
		if error != nil {
			return fmt.Errorf("Failed to increase base asset for user with ID %d: %w", userID, error)
		}
	case sql.ErrNoRows:
		err = repo.CreateBaseAssetEntryAndIncrease(ctx, amountToBuy, walletID, assetOneID)
	default:
		return fmt.Errorf("Failed to check base asset existence: %w", err)
	}

	err = repo.DecreaseBaseAssetInPool(ctx, amountToBuy, assetOneID)
	if err != nil {
		return fmt.Errorf("Failed to decrease base asset in pool: %w", err)
	}

	err = repo.IncreaseQuoteAssetInPool(ctx, amountToSpend, assetTwoID)
	if err != nil {
		return fmt.Errorf("failed to increase quote asset in pool: %w", err)
	}

	err = repo.UpdatePairLastUpdateInfo(ctx, pairID)
	if err != nil {
		return fmt.Errorf("Failed to update pair timestamp: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("failed to commit transaction: %w", err)
	}
	return nil
}

func (s *Service) SellAsset(ctx context.Context, userID int64, pairID int64, amountToSell float32) error {
	tx, err := s.db.BeginTxx(ctx, nil)

	if err != nil {
		return err
	}

	defer func() {
		if p := recover(); p != nil {
			tx.Rollback()
			panic(p)
		} else if err != nil {
			tx.Rollback()
		}
	}()

	repo := s.repo.(*repository.PostgresUserRepository).WithTx(tx)

	var assetOneID, assetTwoID int64
	err = repo.CheckUserExists(ctx, userID)

	if err != nil {
		return err
	}
	err = repo.CheckPairExists(ctx, pairID)

	if err != nil {
		return err
	}
	assetOneID, assetTwoID, err = repo.GetAssetsIdsByPairId(ctx, pairID)
	if err != nil {
		if err == sql.ErrNoRows {
			return fmt.Errorf("Pair with ID %d does not exist", pairID)
		}
		return err
	}

	var walletID int64
	walletID, err = repo.GetWalletIdByUserId(ctx, userID)

	if err != nil {
		if err == sql.ErrNoRows {
			return fmt.Errorf("User with ID %d does not exist", userID)
		}
		return err
	}

	userBalanceAssetOne, err := repo.GetBalanceAssetOne(ctx, userID, pairID)

	if userBalanceAssetOne < amountToSell {
		return fmt.Errorf("Not enough balance")
	}

	pair, err := repo.SearchPair(ctx, pairID)
	assetTwoInPool, err := repo.GetAvailableAmount(ctx, pair.SecondAssetID)

	if err != nil {
		return fmt.Errorf("Failed to get quote asset balance in pool: %w", err)
	}

	_, amountToGet, err := s.CalculateSellPrice(ctx, pairID, amountToSell)
	if err != nil {
		return err
	}

	if assetTwoInPool < amountToGet {
		return fmt.Errorf("Not enough liquidity in pool: user %d gets %.2f, but there are only %.2f in pool",
			userID, amountToGet, assetTwoInPool)
	}

	_, err = repo.GetBalanceAssetTwo(ctx, userID, pairID)
	switch err {
	case nil:
		error := repo.IncreaseQuoteAsset(ctx, amountToGet, walletID, assetTwoID)
		if error != nil {
			return fmt.Errorf("Failed to increase quote asset for user with ID %d: %w", userID, error)
		}
	case sql.ErrNoRows:
		err = repo.CreateQuoteAssetEntryAndIncrease(ctx, amountToGet, walletID, assetTwoID)
	default:
		return fmt.Errorf("Failed to check base asset existence: %w", err)
	}

	err = repo.DecreaseBaseAsset(ctx, amountToSell, walletID, assetOneID)
	if err != nil {
		return fmt.Errorf("failed to increase base asset in pool: %w", err)
	}

	err = repo.DecreaseQuoteAssetInPool(ctx, amountToGet, assetTwoID)
	if err != nil {
		return fmt.Errorf("failed to decrease quote asset in pool: %w", err)
	}

	err = repo.IncreaseBaseAssetInPool(ctx, amountToSell, assetOneID)

	err = repo.UpdatePairLastUpdateInfo(ctx, pairID)
	if err != nil {
		return fmt.Errorf("Failed to update pair timestamp: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("failed to commit transaction: %w", err)
	}
	return nil

}

func (s *Service) AddPair(ctx context.Context, firstName string, secondName string) (*model.Pair, error) {
	firstAssetID := s.repo.SearchAsset(ctx, firstName)
	secondAssetID := s.repo.SearchAsset(ctx, secondName)
	pair := &model.Pair{
		Name:          firstName + "/" + secondName,
		FirstAssetID:  firstAssetID,
		SecondAssetID: secondAssetID,
	}
	id, err := s.repo.AddPair(ctx, pair)
	if err != nil {
		return nil, err
	}
	pair.ID = id
	return pair, nil
}

func (s *Service) UpdatePair(ctx context.Context, id int64, firstAmount float32, secondAmount float32) error {
	pair, err := s.repo.SearchPair(ctx, id)
	if err != nil {
		return err
	}
	return s.repo.UpdatePair(ctx, pair, firstAmount, secondAmount)
}

func (s *Service) RegisterUser(ctx context.Context, login string, username string, password string) (*model.User, error) {
	if login == "" || username == "" || password == "" {
		return nil, fmt.Errorf("invalid data: empty values are disallowed")
	}

	if err := s.repo.CheckLogin(ctx, login); err != nil {
		return nil, err
	}
	if err := s.repo.CheckUsername(ctx, username); err != nil {
		return nil, err
	}

	newUser := &model.User{
		Username: username,
		Login:    login,
		Role:     "user",
	}

	tx, err := s.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, err
	}

	repo := s.repo.WithTx(tx)

	defer func() {
		if err != nil {
			_ = tx.Rollback()
		}
	}()

	walletID, err := repo.CreateWallet(ctx)
	if err != nil {
		return nil, err
	}

	if err := repo.CreateUser(ctx, newUser, password, walletID); err != nil {
		return nil, err
	}

        if err := repo.StartFillUp(ctx, "USDT", walletID); err != nil {
		return nil, err
	}

	if err := tx.Commit(); err != nil {
		return nil, err
	}

	newUser.WalletID = walletID
	return newUser, nil
}

func (s *Service) UpdateUser(ctx context.Context, id int64, login string, username string) error {
	user, err := s.repo.SearchUser(ctx, id)
	if err != nil {
		return err
	}
	if login != "" {
		user.Login = login
	}
	if username != "" {
		user.Username = username
	}
	return s.repo.UpdateUser(ctx, user)
}
