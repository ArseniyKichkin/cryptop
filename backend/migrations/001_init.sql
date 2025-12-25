CREATE TABLE assets (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50),
    amount REAL
);

INSERT INTO assets (name, amount) VALUES
('BTC', 1), ('ETH', 100), ('USDT', 10000);

CREATE TABLE pairs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    asset_one INTEGER,
    asset_two INTEGER,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO pairs (name, asset_one, asset_two) VALUES
('BTC/USDT', 1, 3),
('ETH/USDT', 2, 3);

CREATE TABLE wallets (
    id SERIAL PRIMARY KEY,
    address VARCHAR(255)
);

INSERT INTO wallets (address) VALUES
('sgkr3g5452tb3q'), ('dqeq3g5454tbvq'), ('dqh2qg74545bvq');

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    login VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    wallet_id INTEGER UNIQUE REFERENCES wallets(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (username, login, role, password, wallet_id, created_at, updated_at) VALUES
('admin_user', 'admin', 'admin', 'fc618395b55f38756c9a98ec058c267830f84d448ca4e0b893951784b163b617', 1, NOW(), NOW()),
('lp', 'l@p', 'liquidity-provider', 'a1eef24daee8801312f642eb43e18914cb891645b99979568f2102bec1d7b311', 2, NOW(), NOW()),
('vasya', 'va@sya', 'user', '932f3c1b56257ce8539ac269d7aab42550dacf8818d075f0bdf1990562aae3ef', 3, NOW(), NOW());

CREATE TABLE wallet_asset (
    asset_id INTEGER REFERENCES assets(id) ON DELETE CASCADE,
    wallet_id INTEGER REFERENCES wallets(id) ON DELETE CASCADE,
    PRIMARY KEY (asset_id, wallet_id),
    amount REAL NOT NULL
);

INSERT INTO wallet_asset (asset_id, wallet_id, amount) VALUES
(1, 1, 4), (2, 2, 10), (3, 3, 1000);

