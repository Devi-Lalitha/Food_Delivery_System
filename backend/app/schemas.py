"""Pydantic schemas for request validation and safe API responses."""

from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


# --- Authentication & User Schemas ---
class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    confirm_password: str | None = Field(default=None, min_length=6, max_length=128)

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        stripped = value.strip()
        if len(stripped) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return stripped


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)
    expected_role: Literal["customer", "admin"] | None = None


class UserResponse(BaseModel):
    """Safe user representation — never includes password_hash."""

    id: int
    full_name: str
    email: EmailStr
    phone: str = ""
    address: str = ""
    role: Literal["customer", "admin"]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProfileUpdateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(default="", max_length=20)
    address: str = Field(default="", max_length=500)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        cleaned = value.replace(" ", "").replace("-", "").strip()
        if cleaned and (not cleaned.isdigit() or len(cleaned) != 10):
            raise ValueError("Phone number must be a valid 10-digit number.")
        return cleaned


# --- Product Schemas ---
class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    category: str = Field(..., min_length=2, max_length=60)
    price: int = Field(..., gt=0, le=100000)
    description: str = Field(..., min_length=5, max_length=1000)
    image: str = Field(default="/images/hero-food.jpg", max_length=255)
    popular: bool = False


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    pass


class ProductResponse(ProductBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --- Order Schemas ---
class OrderItemCreate(BaseModel):
    product_id: int = Field(..., gt=0)
    quantity: int = Field(..., gt=0, le=50)


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=10, max_length=20)
    email: EmailStr
    delivery_address: str = Field(..., min_length=5, max_length=500)
    payment_method: str = Field(default="Cash on Delivery", max_length=60)
    items: list[OrderItemCreate] = Field(..., min_length=1)

    @field_validator("phone")
    @classmethod
    def validate_order_phone(cls, value: str) -> str:
        cleaned = value.replace(" ", "").replace("-", "").strip()
        if not cleaned.isdigit() or len(cleaned) != 10:
            raise ValueError("Please enter a valid 10-digit phone number.")
        return cleaned


class OrderItemResponse(BaseModel):
    id: int
    product_id: int | None
    product_name: str
    unit_price: int
    quantity: int
    subtotal: int

    model_config = ConfigDict(from_attributes=True)


class OrderResponse(BaseModel):
    id: int
    order_code: str
    user_id: int
    customer_name: str
    phone: str
    email: str
    delivery_address: str
    payment_method: str
    total_amount: int
    status: str
    created_at: datetime
    items: list[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)


class OrderStatusUpdate(BaseModel):
    status: Literal[
        "Placed",
        "Preparing",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
    ]


# --- Dashboard Summary Schemas ---
class CustomerDashboardResponse(BaseModel):
    user: UserResponse
    total_orders: int
    total_spent: int
    recent_orders: list[OrderResponse]


class AdminDashboardResponse(BaseModel):
    total_products: int
    total_customers: int
    total_orders: int
    recent_orders: list[OrderResponse]
