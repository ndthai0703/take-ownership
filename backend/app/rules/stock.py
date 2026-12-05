from fastapi import HTTPException


def check_quantity(qty: int, stock: int, name: str):
    if qty <= 0:
        raise HTTPException(400, f"Invalid quantity for {name}")
    if qty > stock:
        raise HTTPException(400, f"Only {stock} left of {name}")
