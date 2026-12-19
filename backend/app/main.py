
"""
FastAPI application entry point for Foodie Express.
"""

from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, SessionLocal, engine, get_db
from .models import Product
from .routers import admin, auth, customer, products


# --------------------------------------------------
# DEFAULT FOOD PRODUCTS
# --------------------------------------------------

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


# --------------------------------------------------
# DATABASE INITIALIZATION AND PRODUCT SEEDING
# --------------------------------------------------

def seed_initial_products():
    """
    Insert default food products if the products table is empty.
    Works with the database configured in database.py.
    """

    db = SessionLocal()

    try:
        existing_products = db.query(Product).count()

        if existing_products == 0:
            for item in DEFAULT_PRODUCTS:
                db.add(Product(**item))

            db.commit()

            print("Default food products inserted successfully.")

        else:
            print("Food products already exist. Seeding skipped.")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


# --------------------------------------------------
# FASTAPI LIFESPAN
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Initialize database tables and default products
    when the FastAPI application starts.
    """

    print("Starting Foodie Express API...")

    Base.metadata.create_all(bind=engine)

    seed_initial_products()

    print("Foodie Express API started successfully.")

    yield

    print("Foodie Express API shutting down.")


# --------------------------------------------------
# CREATE FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="Foodie Express API",
    description="Food delivery backend using FastAPI and SQLAlchemy.",
    version="1.0.0",
    lifespan=lifespan,
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

# Allow the deployed Vercel frontend and local development frontend.
# Use exactly one CORS middleware configuration.

cors_origins = [
    settings.frontend_origin,
    *settings.allowed_origins,
    "https://food-delivery-system-vqyn.vercel.app",
    "http://localhost:3000",
]

# Remove empty entries, duplicate origins and trailing slashes.
cors_origins = list(
    dict.fromkeys(
        origin.rstrip("/")
        for origin in cors_origins
        if isinstance(origin, str) and origin.strip()
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS",
    ],
    allow_headers=[
        "Content-Type",
        "Authorization",
        "Accept",
    ],
)


# --------------------------------------------------
# REGISTER API ROUTERS
# --------------------------------------------------

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(customer.router)
app.include_router(admin.router)


# --------------------------------------------------
# HEALTH CHECK ENDPOINT
# --------------------------------------------------

@app.get("/health", tags=["Health"])
def health_check(db: Session = Depends(get_db)):
    """
    Check whether FastAPI and the configured database
    are responding.
    """

    db.execute(text("SELECT 1"))

    return {
        "status": "ok",
        "database": "connected",
        "application": "Foodie Express API",
    }


# --------------------------------------------------
# ROOT ENDPOINT
# --------------------------------------------------

@app.get("/", tags=["Home"])
def home():
    return {
        "message": "Welcome to Foodie Express API",
        "status": "running",
        "documentation": "/docs",
    }
