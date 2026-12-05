CUSTOMER = {
    "name": "An", "phone": "0901234567",
    "email": "an@example.com", "address": "Hà Nội",
}


def test_shipping_fee_thresholds():
    from app.rules.shipping import shipping_fee
    assert shipping_fee(499_999) == 30_000
    assert shipping_fee(500_000) == 0
    assert shipping_fee(500_001) == 0
    assert shipping_fee(190_000) == 30_000


def test_seed_loads_ten_products(client):
    products = client.get("/api/products").json()
    assert len(products) == 10
    assert products[0]["id"] == "d01"
    assert {p["category"] for p in products} <= {"Laptop", "Phone", "Tablet", "Accessory"}
    d09 = client.get("/api/products/d09").json()
    assert d09["battery"] is None  # accessory
    assert d09["category"] == "Accessory"


def test_place_order_decrements_stock(client):
    res = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "items": [{"product_id": "d01", "quantity": 2}],
    })
    assert res.status_code == 201
    body = res.json()
    assert body["code"].startswith("TO-")
    # 14_900_000 x 2 = 29_800_000 >= 500k -> free shipping
    assert body["total"] == 29_800_000
    assert client.get("/api/products/d01").json()["stock"] == 2


def test_order_listed_in_admin(client):
    res = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "items": [{"product_id": "d01", "quantity": 1}],
    })
    code = res.json()["code"]
    orders = client.get("/api/orders").json()
    assert orders[0]["code"] == code
    assert orders[0]["status"] == "New"
    assert orders[0]["customer"]["name"] == "An"


def test_over_stock_rejected(client):
    res = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "items": [{"product_id": "d01", "quantity": 999}],
    })
    assert res.status_code == 400
    assert client.get("/api/products/d01").json()["stock"] == 4


def test_soldout_cannot_be_ordered(client):
    res = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "items": [{"product_id": "d03", "quantity": 1}],  # stock 0
    })
    assert res.status_code == 400


def test_buy_exact_remaining_stock(client):
    res = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "items": [{"product_id": "d04", "quantity": 3}],  # stock exactly 3
    })
    assert res.status_code == 201
    assert client.get("/api/products/d04").json()["stock"] == 0
    again = client.post("/api/orders", json={
        "customer": CUSTOMER,
        "items": [{"product_id": "d04", "quantity": 1}],
    })
    assert again.status_code == 400


def test_missing_field_rejected(client):
    res = client.post("/api/orders", json={
        "customer": {**CUSTOMER, "name": ""},
        "items": [{"product_id": "d01", "quantity": 1}],
    })
    assert res.status_code == 400


def test_bad_phone_email_rejected(client):
    for phone in ["", "12345", "090123456", "09012345678", "1901234567"]:
        res = client.post("/api/orders", json={
            "customer": {**CUSTOMER, "phone": phone},
            "items": [{"product_id": "d01", "quantity": 1}],
        })
        assert res.status_code == 400, phone
    res = client.post("/api/orders", json={
        "customer": {**CUSTOMER, "email": "nope"},
        "items": [{"product_id": "d01", "quantity": 1}],
    })
    assert res.status_code == 400


def test_quote_matches_order_total(client):
    items = [
        {"product_id": "d05", "quantity": 1},   # 4_900_000
        {"product_id": "d09", "quantity": 1},   # 190_000
    ]
    q = client.post("/api/quote", json={"items": items}).json()
    assert q["subtotal"] == 5_090_000
    assert q["shipping_fee"] == 0
    assert q["total"] == 5_090_000
    o = client.post("/api/orders", json={
        "customer": CUSTOMER, "items": items,
    }).json()
    assert o["total"] == q["total"]


def test_small_order_pays_shipping(client):
    items = [{"product_id": "d09", "quantity": 1}]  # 190_000
    q = client.post("/api/quote", json={"items": items}).json()
    assert q["shipping_fee"] == 30_000
    assert q["total"] == 220_000


def test_search_and_filters(client):
    res = client.get("/api/products?search=IPHONE").json()
    assert all("iphone" in p["name"].lower() for p in res)
    laptops = client.get("/api/products?category=Laptop").json()
    assert all(p["category"] == "Laptop" for p in laptops)
    assert len(laptops) == 3
    parts = client.get("/api/products?grade=Parts").json()
    assert len(parts) == 1 and parts[0]["id"] == "d06"
