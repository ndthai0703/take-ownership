import os
from pathlib import Path

from sqlalchemy import (
    ForeignKey,
    MetaData,
    Table,
    Column,
    Text,
    Integer,
    create_engine,
)
from sqlalchemy.pool import StaticPool

ROOT = Path(__file__).resolve().parents[2]

# Persistent SQLite file; tests (and npm scripts) can point TO_DB elsewhere.
DB_PATH = Path(os.environ.get("TO_DB", ROOT / "data" / "app.db"))
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

engine = create_engine(
    f"sqlite:///{DB_PATH}",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
meta = MetaData()

categories = Table(
    "categories", meta,
    Column("slug", Text, primary_key=True),
    Column("name", Text, nullable=False),
)

products = Table(
    "products", meta,
    Column("id", Text, primary_key=True),
    Column("name", Text, nullable=False),
    Column("category", Text, nullable=False),
    Column("grade", Text, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=False, default=""),
    Column("image", Text, nullable=True),
)

orders = Table(
    "orders", meta,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", Text, unique=True, nullable=False),
    Column("customer_name", Text, nullable=False),
    Column("phone", Text, nullable=False),
    Column("email", Text, nullable=False),
    Column("address", Text, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", Text, nullable=False, default="New"),
    Column("created_at", Text, nullable=False),
)

order_items = Table(
    "order_items", meta,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", Text, ForeignKey("products.id"), nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


def create_all():
    meta.create_all(engine)
