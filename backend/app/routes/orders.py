import re
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, func

from ..db import engine, products, orders, order_items
from ..rules.shipping import shipping_fee
from ..rules.stock import check_quantity
from ..seed import utcnow

router = APIRouter(prefix="/api")

PHONE_RE = re.compile(r"^0\d{9}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class ItemIn(BaseModel):
    product_id: str
    quantity: int


class CustomerIn(BaseModel):
    name: str
    phone: str
    email: str
    address: str


class OrderIn(BaseModel):
    customer: CustomerIn
    items: list[ItemIn]


class QuoteIn(BaseModel):
    items: list[ItemIn]


def validate_customer(c: CustomerIn):
    missing = [f for f in ("name", "phone", "email", "address")
               if not getattr(c, f).strip()]
    if missing:
        raise HTTPException(400, f"Missing required field: {', '.join(missing)}")
    if not PHONE_RE.match(c.phone):
        raise HTTPException(400, "Phone must be 10 digits starting with 0")
    if not EMAIL_RE.match(c.email):
        raise HTTPException(400, "Invalid email")


def read_items(conn, items):
    """Read products, validate stock, return [(product_row, qty), ...]."""
    out = []
    for it in items:
        r = conn.execute(
            select(products).where(products.c.id == it.product_id)
        ).first()
        if r is None:
            raise HTTPException(400, f"Unknown product {it.product_id}")
        check_quantity(it.quantity, r.stock, r.name)
        out.append((r, it.quantity))
    return out


@router.post("/quote")
def quote(q: QuoteIn):
    if not q.items:
        raise HTTPException(400, "Cart is empty")
    with engine.connect() as conn:
        lines = read_items(conn, q.items)
    subtotal = sum(r.price * qty for r, qty in lines)
    fee = shipping_fee(subtotal)
    return {
        "items": [
            {"product_id": r.id, "name": r.name, "unit_price": r.price,
             "quantity": qty, "line_total": r.price * qty}
            for r, qty in lines
        ],
        "subtotal": subtotal,
        "shipping_fee": fee,
        "total": subtotal + fee,
    }


@router.post("/orders", status_code=201)
def place_order(o: OrderIn):
    validate_customer(o.customer)
    if not o.items:
        raise HTTPException(400, "Cart is empty")
    with engine.begin() as conn:
        lines = read_items(conn, o.items)
        subtotal = sum(r.price * qty for r, qty in lines)
        fee = shipping_fee(subtotal)
        total = subtotal + fee
        n = conn.execute(select(func.count()).select_from(orders)).scalar() or 0
        code = f"TO-{n + 1:06d}"
        res = conn.execute(orders.insert().values(
            code=code,
            customer_name=o.customer.name.strip(),
            phone=o.customer.phone.strip(),
            email=o.customer.email.strip(),
            address=o.customer.address.strip(),
            shipping_fee=fee, total=total, status="New",
            created_at=utcnow(),
        ))
        oid = res.inserted_primary_key[0]
        for r, qty in lines:
            conn.execute(order_items.insert().values(
                order_id=oid, product_id=r.id, quantity=qty, unit_price=r.price))
            conn.execute(
                products.update()
                .where(products.c.id == r.id)
                .values(stock=products.c.stock - qty)
            )
    return {"code": code, "total": total}


@router.get("/orders")
def list_orders():
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders).order_by(orders.c.id.desc())
        ).fetchall()
        out = []
        for o in rows:
            items = conn.execute(
                select(order_items).where(order_items.c.order_id == o.id)
            ).fetchall()
            pnames = {}
            for it in items:
                if it.product_id not in pnames:
                    r = conn.execute(
                        select(products.c.name).where(products.c.id == it.product_id)
                    ).scalar()
                    pnames[it.product_id] = r or it.product_id
            out.append({
                "id": o.id, "code": o.code,
                "customer": {
                    "name": o.customer_name, "phone": o.phone,
                    "email": o.email, "address": o.address,
                },
                "lines": [
                    {"name": pnames[i.product_id], "quantity": i.quantity,
                     "unit_price": i.unit_price}
                    for i in items
                ],
                "subtotal": sum(i.unit_price * i.quantity for i in items),
                "shipping_fee": o.shipping_fee, "total": o.total,
                "status": o.status, "created_at": o.created_at,
            })
    return out
