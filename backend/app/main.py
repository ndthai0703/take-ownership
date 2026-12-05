from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles

from .db import ROOT, create_all
from .seed import seed_if_empty
from .routes import products, orders

create_all()
seed_if_empty()

app = FastAPI(title="Take Ownership")
app.include_router(products.router)
app.include_router(orders.router)

IMAGES = ROOT / "seed" / "images"


class ImgDir(StaticFiles):
    def __init__(self):
        super().__init__(directory=str(IMAGES))


@app.get("/api/images/{filename}")
def get_image(filename: str):
    p = (IMAGES / filename).resolve()
    if not str(p).startswith(str(IMAGES.resolve())) or not p.is_file():
        raise HTTPException(404, "Image not found")
    from fastapi.responses import FileResponse
    return FileResponse(p)
