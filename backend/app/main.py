from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from . import models

from .products.router import router as products_router
from .auth.router import router as auth_router
from .cart.router import router as cart_router
from .orders.router import router as orders_router
from .users.router import router as users_router

app = FastAPI(
    title="Luxora E-Commerce API"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(
    products_router,
    prefix="/products",
    tags=["Products"]
)

app.include_router(
    auth_router,
    tags=["Authentication"]
)

app.include_router(
    cart_router,
    tags=["Shopping Cart"]
)

app.include_router(
    orders_router,
    tags=["Orders"]
)

app.include_router(
    users_router,
    tags=["Users"]
)


@app.get("/")
def root():
    return {
        "message": "Welcome to Luxora E-Commerce API"
    }