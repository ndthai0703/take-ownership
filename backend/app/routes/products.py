from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, or_

from ..db import engine, products

router = APIRouter(prefix="/api")

VALID_CATEGORIES = {"Laptop", "Phone", "Tablet", "Accessory"}
VALID_GRADES = {"A", "B", "C", "Parts"}


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: int | None = None
    price: int
    stock: int = 0
    description: str = ""
    image: str | None = None


def validate(p: ProductIn):
    if not p.name.strip():
        raise HTTPException(400, "Name is required")
    if p.category not in VALID_CATEGORIES:
        raise HTTPException(400, "Category must be Laptop, Phone, Tablet or Accessory")
    if p.grade not in VALID_GRADES:
        raise HTTPException(400, "Grade must be A, B, C or Parts")
    needs_battery = p.category in ("Laptop", "Phone", "Tablet")
    if needs_battery and (p.battery is None or not (0 <= p.battery <= 100)):
        raise HTTPException(400, "Battery 0-100 is required for this category")
    if not needs_battery and p.battery is not None:
        raise HTTPException(400, "Accessories have no battery")
    if p.price <= 0:
        raise HTTPException(400, "Price must be positive")
    if p.stock < 0:
        raise HTTPException(400, "Stock cannot be negative")


def row_to_dict(r):
    return {
        "id": r.id, "name": r.name, "category": r.category, "grade": r.grade,
        "battery": r.battery, "price": r.price, "stock": r.stock,
        "description": r.description, "image": r.image,
    }


@router.get("/products")
def list_products(search: str = "", category: str = "", grade: str = ""):
    q = select(products)
    if search:
        q = q.where(products.c.name.ilike(f"%{search}%"))
    if category:
        q = q.where(products.c.category == category)
    if grade:
        q = q.where(products.c.grade == grade)
    with engine.connect() as conn:
        return [row_to_dict(r) for r in conn.execute(q)]


@router.get("/products/{pid}")
def get_product(pid: str):
    with engine.connect() as conn:
        r = conn.execute(
            select(products).where(products.c.id == pid)
        ).first()
    if r is None:
        raise HTTPException(404, "Product not found")
    return row_to_dict(r)


@router.post("/products", status_code=201)
def create_product(p: ProductIn):
    validate(p)
    pid = p.name.strip()[:16].replace(" ", "-").lower() or "p"
    import uuid
    pid = f"{pid}-{uuid.uuid4().hex[:6]}"
    with engine.begin() as conn:
        conn.execute(products.insert().values(id=pid, **p.model_dump()))
    return get_product(pid)


@router.put("/products/{pid}")
def update_product(pid: str, p: ProductIn):
    validate(p)
    with engine.begin() as conn:
        cur = conn.execute(
            select(products).where(products.c.id == pid)
        ).first()
        if cur is None:
            raise HTTPException(404, "Product not found")
        conn.execute(
            products.update().where(products.c.id == pid).values(**p.model_dump())
        )
    return get_product(pid)
