ALTER TABLE restaurants DROP CONSTRAINT IF EXISTS restaurants_app_check;
ALTER TABLE restaurants
    ADD CONSTRAINT restaurants_app_check CHECK (app ~ '^[a-z0-9_-]{2,40}$');
