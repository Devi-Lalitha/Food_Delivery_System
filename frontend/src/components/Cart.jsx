"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "../context/CartContext";

/*
  Cart Component (Client Component)
  Reads cart state and actions directly from CartContext.
  Displays selected items, quantity controls (+ / -), remove buttons,
  clear cart button, subtotal, delivery fee, and total price.
*/
export default function Cart() {
  const {
    cart,
    totalCartItems,
    subtotalAmount,
    deliveryFee,
    totalCartAmount,
    updateQuantity,
    removeFromCart,
    clearCart
  } = useCart();

  return (
    <div className="cart-card">
      <div className="cart-header-row">
        <div>
          <h3>Your Shopping Cart ({totalCartItems})</h3>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            className="btn btn-sm btn-danger-outline"
            onClick={clearCart}
          >
            Clear Cart
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart-box">
          <h4>Your cart is currently empty</h4>
          <p>
            Add some delicious dishes from our menu to get started with your
            order.
          </p>
          <Link href="/menu" className="btn btn-primary">
            Browse Food Menu
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-items-list">
            {cart.map((item) => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-left">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-item-img"
                  />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <span>
                      &#8377;{item.price} &times; {item.quantity} = &#8377;
                      {item.price * item.quantity}
                    </span>
                  </div>
                </div>

                <div className="cart-item-controls">
                  <div className="qty-box">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.id, -1)}
                    >
                      -
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.id, 1)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary-box">
            <div className="summary-row">
              <span>Items ({totalCartItems})</span>
              <span>&#8377;{subtotalAmount}</span>
            </div>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>&#8377;{subtotalAmount}</span>
            </div>
            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
            </div>
            <div className="summary-row total">
              <span>Total Price</span>
              <span className="text-orange">&#8377;{totalCartAmount}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
