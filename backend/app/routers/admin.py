"""Admin-only routes: dashboard, users, orders, and product management."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..dependencies import require_admin, verify_csrf_origin
from ..models import Order, Product, User
from ..schemas import (
    AdminDashboardResponse,
    OrderResponse,
    OrderStatusUpdate,
    ProductCreate,
    ProductResponse,
    ProductUpdate,
    UserResponse,
)

router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
    dependencies=[Depends(require_admin)],
)


@router.get("/dashboard", response_model=AdminDashboardResponse)
def get_admin_dashboard(db: Session = Depends(get_db)):
    """Return summary counts and recent orders for the admin dashboard."""
    total_products = db.query(Product).count()
    total_customers = db.query(User).filter(User.role == "customer").count()
    total_orders = db.query(Order).count()
    recent_orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .order_by(Order.created_at.desc(), Order.id.desc())
        .limit(5)
        .all()
    )
    return AdminDashboardResponse(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        recent_orders=recent_orders,
    )


@router.get("/users", response_model=list[UserResponse])
def list_customers(db: Session = Depends(get_db)):
    """Return all registered customer accounts (without password hashes)."""
    return (
        db.query(User)
        .filter(User.role == "customer")
        .order_by(User.created_at.desc(), User.id.desc())
        .all()
    )


@router.get("/orders", response_model=list[OrderResponse])
def list_all_orders(db: Session = Depends(get_db)):
    """Return all customer orders across the platform."""
    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )


@router.patch(
    "/orders/{order_id}/status",
    response_model=OrderResponse,
    dependencies=[Depends(verify_csrf_origin)],
)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
):
    """Update the delivery status of a customer order."""
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found.",
        )

    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order


@router.post(
    "/products",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf_origin)],
)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    """Create a new food item on the menu."""
    product = Product(
        name=payload.name.strip(),
        category=payload.category.strip(),
        price=payload.price,
        description=payload.description.strip(),
        image=payload.image.strip() or "/images/hero-food.jpg",
        popular=payload.popular,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.put(
    "/products/{product_id}",
    response_model=ProductResponse,
    dependencies=[Depends(verify_csrf_origin)],
)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
):
    """Update an existing food item."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )

    product.name = payload.name.strip()
    product.category = payload.category.strip()
    product.price = payload.price
    product.description = payload.description.strip()
    product.image = payload.image.strip() or "/images/hero-food.jpg"
    product.popular = payload.popular

    db.commit()
    db.refresh(product)
    return product


@router.delete(
    "/products/{product_id}",
    dependencies=[Depends(verify_csrf_origin)],
)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    """Delete a food item from the menu."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )

    db.delete(product)
    db.commit()
    return {"message": f"Product '{product.name}' deleted successfully."}
