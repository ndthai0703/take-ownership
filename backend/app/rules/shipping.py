FREE_SHIPPING_FROM = 500_000
FLAT_FEE = 30_000


def shipping_fee(subtotal: int) -> int:
    """0 if subtotal >= 500_000 VND, else 30_000 VND."""
    if subtotal < 0:
        raise ValueError("subtotal must be >= 0")
    return 0 if subtotal >= FREE_SHIPPING_FROM else FLAT_FEE
