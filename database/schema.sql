CREATE TABLE IF NOT EXISTS states (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL,
    CONSTRAINT states_name_trimmed CHECK (name = trim(name)),
    CONSTRAINT states_name_not_blank CHECK (length(name) > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS states_name_lower_unique
    ON states (lower(trim(name)));

CREATE TABLE IF NOT EXISTS categories (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL,
    CONSTRAINT categories_name_trimmed CHECK (name = trim(name)),
    CONSTRAINT categories_name_not_blank CHECK (length(name) > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS categories_name_lower_unique
    ON categories (lower(trim(name)));

CREATE TABLE IF NOT EXISTS dishes (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    state_id integer NOT NULL REFERENCES states (id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    category_id integer NOT NULL REFERENCES categories (id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    name varchar(150) NOT NULL,
    description text NOT NULL,
    image_url text,
    estimated_price numeric(10, 2) NOT NULL,
    CONSTRAINT dishes_name_trimmed CHECK (name = trim(name)),
    CONSTRAINT dishes_name_not_blank CHECK (length(name) > 0),
    CONSTRAINT dishes_description_not_blank CHECK (length(trim(description)) > 0),
    CONSTRAINT dishes_estimated_price_non_negative CHECK (estimated_price >= 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS dishes_state_category_name_lower_unique
    ON dishes (state_id, category_id, lower(trim(name)));

CREATE INDEX IF NOT EXISTS dishes_state_id_idx ON dishes (state_id);
CREATE INDEX IF NOT EXISTS dishes_category_id_idx ON dishes (category_id);
CREATE INDEX IF NOT EXISTS dishes_estimated_price_idx ON dishes (estimated_price);

CREATE TABLE IF NOT EXISTS users (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL,
    email varchar(254) NOT NULL,
    password_hash text NOT NULL,
    role varchar(20) NOT NULL DEFAULT 'user'
        CONSTRAINT users_role_valid CHECK (role IN ('user', 'admin')),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT users_name_trimmed CHECK (name = trim(name)),
    CONSTRAINT users_name_not_blank CHECK (length(name) > 0),
    CONSTRAINT users_email_trimmed CHECK (email = trim(email)),
    CONSTRAINT users_email_not_blank CHECK (length(email) > 0)
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS role varchar(20) NOT NULL DEFAULT 'user'
    CONSTRAINT users_role_valid CHECK (role IN ('user', 'admin'));

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique
    ON users (lower(trim(email)));

CREATE TABLE IF NOT EXISTS user_sessions (
    id uuid PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz
);

CREATE INDEX IF NOT EXISTS user_sessions_user_id_idx
    ON user_sessions (user_id);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash char(64) NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    used_at timestamptz
);

CREATE INDEX IF NOT EXISTS password_reset_tokens_user_id_idx
    ON password_reset_tokens (user_id);

CREATE UNIQUE INDEX IF NOT EXISTS password_reset_tokens_one_active_per_user
    ON password_reset_tokens (user_id)
    WHERE used_at IS NULL;

CREATE TABLE IF NOT EXISTS favourites (
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    dish_id integer NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, dish_id)
);

CREATE TABLE IF NOT EXISTS recently_viewed (
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    dish_id integer NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
    viewed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, dish_id)
);

CREATE TABLE IF NOT EXISTS dish_reviews (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dish_id integer NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating smallint NOT NULL,
    review text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT dish_reviews_rating_range CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT dish_reviews_review_valid CHECK (
        review IS NULL OR (
            review = trim(review) AND
            length(review) BETWEEN 1 AND 2000
        )
    ),
    CONSTRAINT dish_reviews_dish_user_unique UNIQUE (dish_id, user_id)
);

CREATE INDEX IF NOT EXISTS dish_reviews_user_id_idx
    ON dish_reviews (user_id);

CREATE INDEX IF NOT EXISTS dish_reviews_dish_created_idx
    ON dish_reviews (dish_id, created_at DESC);
