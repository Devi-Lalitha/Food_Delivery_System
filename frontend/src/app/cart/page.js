"use client";

import React from "react";
import Cart from "../../components/Cart";
import OrderForm from "../../components/OrderForm";

/*
  Cart & Checkout Page (src/app/cart/page.js)
  Allows reviewing cart items, adjusting quantities, and submitting
  authenticated customer orders to FastAPI + SQLite.
*/
export default function CartPage() {
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Shopping Cart &amp; Checkout</h1>
          <p>
            Review your selected dishes, adjust quantities, and enter your
            delivery details to place your order.
          </p>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="checkout-layout">
            <Cart />
            <OrderForm />
          </div>
        </div>
      </section>
    </>
  );
}
