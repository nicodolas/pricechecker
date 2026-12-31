CREATE EXTENSION IF NOT EXISTS unaccent;
ALTER TABLE dishes ADD COLUMN IF NOT EXISTS original_price integer;
ALTER TABLE restaurants DROP CONSTRAINT IF EXISTS restaurants_app_check;
ALTER TABLE restaurants
    ADD CONSTRAINT restaurants_app_check CHECK (app ~ '^[a-z0-9_-]{2,40}$');
