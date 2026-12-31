import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scraper'))
from base_worker import resolve_ward_code
import psycopg2

conn = psycopg2.connect(os.environ['DATABASE_URL'])
cur = conn.cursor()
cur.execute("SELECT id, address FROM restaurants WHERE ward_code IS NULL AND address IS NOT NULL")
rows = cur.fetchall()
updated = 0
for restaurant_id, address in rows:
    ward_code = resolve_ward_code(address)
    if ward_code:
        cur.execute('UPDATE restaurants SET ward_code = %s WHERE id = %s', (ward_code, restaurant_id))
        updated += 1
conn.commit()
print(f'Backfilled {updated}/{len(rows)} restaurants')
cur.close()
conn.close()
