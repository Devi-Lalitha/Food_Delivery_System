"""FastAPI application entry point for Foodie Express."""

from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, SessionLocal, engine, get_db
from .models import Product
from .routers import admin, auth, customer, products

DEFAULT_PRODUCTS = [
    {
        "name": "Chicken Biryani",
        "category": "Biryani",
        "price": 220,
        "popular": True,
        "image": "/images/chicken-biryani.jpg",
        "description": "Fragrant long-grain basmati rice layered with tender spiced chicken, saffron, and caramelized onions.",
    },
    {
        "name": "Veg Biryani",
        "category": "Biryani",
        "price": 160,
        "popular": False,
        "image": "/images/veg-biryani.jpg",
        "description": "Aromatic basmati rice slow-cooked with fresh garden vegetables, paneer cubes, cashews, and mint raita.",
    },
    {
        "name": "Margherita Pizza",
        "category": "Pizza",
        "price": 199,
        "popular": True,
        "image": "/images/margherita-pizza.jpg",
        "description": "Crispy hand-tossed crust topped with tangy tomato sauce, melted mozzarella cheese, and fresh basil.",
    },
    {
        "name": "Chicken Burger",
        "category": "Burgers",
        "price": 150,
        "popular": True,
        "image": "/images/chicken-burger.jpg",
        "description": "Golden crispy chicken fillet with cheddar cheese, crisp lettuce, ripe tomato, and signature spicy mayo.",
    },
    {
        "name": "French Fries",
        "category": "Burgers",
        "price": 100,
        "popular": False,
        "image": "/images/french-fries.jpg",
        "description": "Crunchy golden potato fries dusted with sea salt and served with classic tomato ketchup and cheese dip.",
    },
    {
        "name": "Paneer Pizza",
        "category": "Pizza",
        "price": 250,
        "popular": True,
        "image": "/images/paneer-pizza.jpg",
        "description": "Smoky tandoori-marinated paneer cubes, crunchy bell peppers, red onions, and rich mozzarella cheese.",
    },
    {
        "name": "Chocolate Cake",
        "category": "Desserts",
        "price": 120,
        "popular": False,
        "image": "/images/chocolate-cake.jpg",
        "description": "Moist dark chocolate sponge layered with silky chocolate ganache and topped with dark chocolate curls.",
    },
    {
        "name": "Fresh Orange Juice",
        "category": "Beverages",
        "price": 80,
        "popular": False,
        "image": "/images/fresh-juice.jpg",
        "description": "Chilled, freshly squeezed Valencia oranges with zero added sugar or artificial preservatives.",
    },
    {
        "name": "Chicken Noodles",
        "category": "Chinese",
        "price": 180,
        "popular": False,
        "image": "/images/chinese-food.jpg",
        "description": "Wok-tossed noodles cooked with tender chicken strips, crunchy vegetables, and savory soy-garlic sauce.",
    },
    {
        "name": "Ice Cream",
        "category": "Desserts",
        "price": 90,
        "popular": False,
        "image": "/images/ice-cream.svg",
        "description": "Creamy vanilla, chocolate, and strawberry scoops topped with chocolate drizzle and crispy wafer rolls.",
    },
    {
        "name": "Paneer Butter Masala",
        "category": "North Indian",
        "price": 200,
        "popular": True,
        "image": "/images/paneer-butter-masala.svg",
        "description": "Soft cottage cheese cubes simmered in a rich, velvety tomato-butter gravy finished with fresh cream.",
    },
    {
        "name": "Veg Fried Rice",
        "category": "Chinese",
        "price": 140,
        "popular": False,
        "image": "/images/veg-fried-rice.svg",
        "description": "Steamed basmati rice stir-fried on high flame with crisp carrots, peas, spring onions, and soy sauce.",
    },
]


def seed_initial_products() -> None:
    """Insert the 12 default Foodie Express dishes if the products table is empty."""
    db = SessionLocal()
    try:
        if db.query(Product).count() == 0:
            for item in DEFAULT_PRODUCTS:
                db.add(Product(**item))
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Create SQLite tables and initial menu items automatically on startup."""
    Base.metadata.create_all(bind=engine)
    seed_initial_products()
    yield


app = FastAPI(
    title="Foodie Express API",
    description="FastAPI + SQLite backend with Argon2 & HTTP-only JWT cookie authentication.",
    version="1.0.0",
    lifespan=lifespan,
)

# Exact frontend origins with credentials enabled (never wildcard '*' with cookies)
cors_origins = list(dict.fromkeys([settings.frontend_origin, *settings.allowed_origins]))
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(customer.router)
app.include_router(admin.router)


@app.get("/health", tags=["Health"])
def health_check(db: Session = Depends(get_db)):
    """Confirm FastAPI and SQLite connectivity."""
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}
