ALTER TABLE restaurants
    ADD COLUMN IF NOT EXISTS ward_code text,
    ADD COLUMN IF NOT EXISTS branch_key text,
    ALTER COLUMN district_id DROP NOT NULL;
CREATE INDEX IF NOT EXISTS restaurant_ward_idx ON restaurants(ward_code);
