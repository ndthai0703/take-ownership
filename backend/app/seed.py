"""Load seed/seed-products.json into the database.

On import: seeds only if the products table is empty.
Run `uv run python -m app.seed --reset` (npm run seed) to wipe and reseed.
"""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

from .db import engine, meta, products, orders, order_items, create_all, ROOT

SEED_FILE = ROOT / "seed" / "seed-products.json"

CATEGORY_MAP = {
    "laptop": "Laptop",
    "dien-thoai": "Phone",
    "may-tinh-bang": "Tablet",
    "phu-kien": "Accessory",
}


def load_products():
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    rows = []
    for p in data["products"]:
        rows.append({
            "id": p["id"],
            "name": p["name"],
            "category": CATEGORY_MAP[p["category"]],
            "grade": p["grade"],
            "battery": p["battery"],
            "price": p["price"],
            "stock": p["stock"],
            "description": p["description"],
            "image": p["image"],
        })
    return rows


def seed_if_empty():
    create_all()
    with engine.begin() as conn:
        if conn.execute(products.select().limit(1)).first() is None:
            conn.execute(products.insert(), load_products())


def reset():
    create_all()
    with engine.begin() as conn:
        for t in (order_items, orders, products):
            t.drop(conn, checkfirst=True)
        meta.create_all(engine)
    with engine.begin() as conn:
        conn.execute(products.insert(), load_products())
    print(f"Seeded {len(load_products())} products to {engine.url.database}")


def utcnow():
    return datetime.now(timezone.utc).isoformat()


if __name__ == "__main__":
    if "--reset" in sys.argv:
        reset()
    else:
        seed_if_empty()
        print("Seed check done")
