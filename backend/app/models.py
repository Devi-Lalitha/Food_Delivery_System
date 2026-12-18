"""SQLAlchemy ORM models for Users, Products, Orders, and OrderItems."""

from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from .database import Base


def utc_now():
    """Return the current UTC timestamp."""
    return datetime.now(timezone.utc)


class User(Base):
    """Represents a registered customer or seeded admin user."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone = Column(String(20), nullable=True, default="")
    address = Column(Text, nullable=True, default="")
    password_hash = Column(String(255), nullable=False)
    # Role is strictly controlled by the backend ("customer" or "admin")
    role = Column(String(20), nullable=False, default="customer")
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    orders = relationship(
        "Order", back_populates="user", cascade="all, delete-orphan"
    )


class Product(Base):
    """Represents a food item on the Foodie Express menu."""

    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    category = Column(String(60), nullable=False, index=True)
    price = Column(Integer, nullable=False)
    description = Column(Text, nullable=False)
    image = Column(String(255), nullable=False, default="/images/hero-food.jpg")
    popular = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    order_items = relationship("OrderItem", back_populates="product")


class Order(Base):
    """Represents a customer food order."""

    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_code = Column(String(20), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    customer_name = Column(String(120), nullable=False)
    phone = Column(String(20), nullable=False)
    email = Column(String(255), nullable=False)
    delivery_address = Column(Text, nullable=False)
    payment_method = Column(String(60), nullable=False, default="Cash on Delivery")
    total_amount = Column(Integer, nullable=False)
    status = Column(String(40), nullable=False, default="Placed")
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    user = relationship("User", back_populates="orders")
    items = relationship(
        "OrderItem", back_populates="order", cascade="all, delete-orphan"
    )


class OrderItem(Base):
    """Line item linking an Order to a Product with quantity and price snapshot."""

    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False, index=True)
    product_id = Column(
        Integer, ForeignKey("products.id", ondelete="SET NULL"), nullable=True
    )
    product_name = Column(String(120), nullable=False)
    unit_price = Column(Integer, nullable=False)
    quantity = Column(Integer, nullable=False)
    subtotal = Column(Integer, nullable=False)

    order = relationship("Order", back_populates="items")
    product = relationship("Product", back_populates="order_items")
