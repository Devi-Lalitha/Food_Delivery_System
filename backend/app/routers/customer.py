"""Customer-only routes: dashboard, profile, and customer orders."""

import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..dependencies import require_customer, verify_csrf_origin
from ..models import Order, OrderItem, Product, User
from ..schemas import (
    CustomerDashboardResponse,
    OrderCreate,
    OrderResponse,
    ProfileUpdateRequest,
    UserResponse,
)

router = APIRouter(prefix="/customer", tags=["Customer"])


def generate_order_code(db: Session) -> str:
    """Generate a unique readable order code such as #FE-4821."""
    for _ in range(10):
        candidate = f"#FE-{random.randint(1000, 9999)}"
        exists = db.query(Order).filter(Order.order_code == candidate).first()
        if not exists:
            return candidate
    return f"#FE-{random.randint(10000, 99999)}"


@router.get("/dashboard", response_model=CustomerDashboardResponse)
def get_customer_dashboard(
    current_user: User = Depends(require_customer),
    db: Session = Depends(get_db),
):
    """Return dashboard stats and recent orders for the logged-in customer."""
    orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )
    total_spent = sum(order.total_amount for order in orders)
    return CustomerDashboardResponse(
        user=current_user,
        total_orders=len(orders),
        total_spent=total_spent,
        recent_orders=orders[:5],
    )


@router.get("/profile", response_model=UserResponse)
def get_customer_profile(current_user: User = Depends(require_customer)):
    """Return the logged-in customer's profile."""
    return current_user


@router.put(
    "/profile",
    response_model=UserResponse,
    dependencies=[Depends(verify_csrf_origin)],
)
def update_customer_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(require_customer),
    db: Session = Depends(get_db),
):
    """Update only safe profile fields (name, phone, address) — never role."""
    current_user.full_name = payload.full_name.strip()
    current_user.phone = payload.phone
    current_user.address = payload.address.strip()
    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/orders", response_model=list[OrderResponse])
def list_customer_orders(
    current_user: User = Depends(require_customer),
    db: Session = Depends(get_db),
):
    """Return ONLY orders belonging to the currently authenticated customer."""
    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )


@router.post(
    "/orders",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf_origin)],
)
def place_customer_order(
    payload: OrderCreate,
    current_user: User = Depends(require_customer),
    db: Session = Depends(get_db),
):
    """Create a new order for the logged-in customer using real DB product prices."""
    product_ids = [item.product_id for item in payload.items]
    products = db.query(Product).filter(Product.id.in_(product_ids)).all()
    product_map = {product.id: product for product in products}

    if len(product_map) != len(set(product_ids)):
        missing_ids = [pid for pid in set(product_ids) if pid not in product_map]
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid product ID(s) in cart: {missing_ids}",
        )

    order_items = []
    total_amount = 0

    for item in payload.items:
        product = product_map[item.product_id]
        subtotal = product.price * item.quantity
        total_amount += subtotal
        order_items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,
                unit_price=product.price,
                quantity=item.quantity,
                subtotal=subtotal,
            )
        )

    new_order = Order(
        order_code=generate_order_code(db),
        user_id=current_user.id,
        customer_name=payload.customer_name.strip(),
        phone=payload.phone,
        email=payload.email.strip().lower(),
        delivery_address=payload.delivery_address.strip(),
        payment_method=payload.payment_method.strip(),
        total_amount=total_amount,
        status="Placed",
        items=order_items,
    )

    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return new_order
