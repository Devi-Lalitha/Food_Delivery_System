"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { placeCustomerOrderApi } from "../lib/api";

/*
  OrderForm Component (Client Component)
  Submits authenticated customer orders to FastAPI POST /customer/orders.
  FastAPI calculates total price on the backend from SQLite products and
  assigns the order to the authenticated customer.
*/
export default function OrderForm() {
  const { user, isCustomer, isAdmin } = useAuth();
  const { cart, totalCartAmount, clearCart, showNotification } = useCart();

  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
    paymentMethod: "Cash on Delivery"
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Pre-fill form fields when authenticated customer data is available
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        customerName: prev.customerName || user.full_name || "",
        phone: prev.phone || user.phone || "",
        email: prev.email || user.email || "",
        address: prev.address || user.address || ""
      }));
    }
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submitError) setSubmitError("");
  };

  const validateForm = () => {
    const newErrors = {};
    const cleanPhone = formData.phone.replace(/\s|-/g, "").trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (formData.customerName.trim() === "") {
      newErrors.customerName = "Please enter your full name.";
    }

    if (!/^\d{10}$/.test(cleanPhone)) {
      newErrors.phone = "Please enter a valid 10-digit phone number.";
    }

    if (!emailPattern.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (formData.address.trim().length < 5) {
      newErrors.address = "Please enter your complete delivery address.";
    }

    if (cart.length === 0) {
      newErrors.cart =
        "Your cart is empty! Please add at least one food item before placing an order.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");

    if (!user) {
      setSubmitError("Please log in as a customer before placing an order.");
      return;
    }

    if (!isCustomer) {
      setSubmitError(
        "Only customer accounts can place orders. Please log in with a customer account."
      );
      return;
    }

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const createdOrder = await placeCustomerOrderApi({
        customer_name: formData.customerName.trim(),
        phone: formData.phone.replace(/\s|-/g, "").trim(),
        email: formData.email.trim(),
        delivery_address: formData.address.trim(),
        payment_method: formData.paymentMethod,
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity
        }))
      });

      setConfirmedOrder(createdOrder);
      clearCart(true);
      showNotification(
        `Order ${createdOrder.order_code} placed successfully!`,
        "success"
      );
    } catch (error) {
      setSubmitError(error.message || "Could not place order.");
      showNotification(error.message || "Could not place order.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="order-form-card">
      <h3>Delivery &amp; Checkout Details</h3>

      {!user && (
        <div className="demo-disclaimer" style={{ marginBottom: "18px" }}>
          <strong>Login Required to Checkout</strong>
          You can browse the menu and add dishes to your cart freely, then{" "}
          <Link href="/login" style={{ textDecoration: "underline", fontWeight: 700 }}>
            Login
          </Link>{" "}
          or{" "}
          <Link href="/register" style={{ textDecoration: "underline", fontWeight: 700 }}>
            Register
          </Link>{" "}
          to save your order to your account.
        </div>
      )}

      {isAdmin && (
        <div className="demo-disclaimer" style={{ marginBottom: "18px" }}>
          <strong>Admin Session Active</strong>
          You are logged in as an administrator. Customer orders must be placed
          from a customer account.
        </div>
      )}

      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="customerName">
            Customer Name <span className="required">*</span>
          </label>
          <input
            id="customerName"
            name="customerName"
            type="text"
            placeholder="Enter your full name"
            value={formData.customerName}
            onChange={handleChange}
            className={errors.customerName ? "input-error" : ""}
          />
          <span className="error-text">{errors.customerName || ""}</span>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="phone">
              Phone Number <span className="required">*</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="10-digit mobile number"
              value={formData.phone}
              onChange={handleChange}
              className={errors.phone ? "input-error" : ""}
            />
            <span className="error-text">{errors.phone || ""}</span>
          </div>

          <div className="form-group">
            <label htmlFor="email">
              Email Address <span className="required">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? "input-error" : ""}
            />
            <span className="error-text">{errors.email || ""}</span>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="address">
            Delivery Address <span className="required">*</span>
          </label>
          <textarea
            id="address"
            name="address"
            rows="3"
            placeholder="House/Flat No., Street, Landmark, City & PIN Code"
            value={formData.address}
            onChange={handleChange}
            className={errors.address ? "input-error" : ""}
          />
          <span className="error-text">{errors.address || ""}</span>
        </div>

        <div className="form-group">
          <label htmlFor="paymentMethod">
            Payment Method <span className="required">*</span>
          </label>
          <select
            id="paymentMethod"
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleChange}
          >
            <option value="Cash on Delivery">Cash on Delivery</option>
            <option value="UPI on Delivery">UPI on Delivery</option>
            <option value="Card on Delivery">Card on Delivery</option>
          </select>
        </div>

        {errors.cart && (
          <div className="form-alert error" role="alert">
            {errors.cart}
          </div>
        )}

        {submitError && (
          <div className="form-alert error" role="alert">
            {submitError}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-submit"
          disabled={submitting}
        >
          {submitting
            ? "Placing Order..."
            : `Place Order ${cart.length > 0 ? `(₹${totalCartAmount})` : ""}`}
        </button>
      </form>

      {confirmedOrder && (
        <div className="order-confirmation" role="region" aria-live="polite">
          <h4>Order Confirmed! ({confirmedOrder.order_code})</h4>
          <p>
            Thank you, <strong>{confirmedOrder.customer_name}</strong>! Your
            order has been saved to SQLite and sent to our kitchen.
          </p>
          <p>
            Phone: {confirmedOrder.phone} | Email: {confirmedOrder.email}
          </p>
          <p>Delivery Address: {confirmedOrder.delivery_address}</p>
          <p>Payment Method: {confirmedOrder.payment_method}</p>

          <ul className="confirmation-items">
            {confirmedOrder.items.map((item) => (
              <li key={item.id}>
                <span>
                  {item.product_name} &times; {item.quantity}
                </span>
                <strong>&#8377;{item.subtotal}</strong>
              </li>
            ))}
          </ul>

          <p className="confirmation-total">
            Total Amount: &#8377;{confirmedOrder.total_amount}
          </p>

          <div style={{ marginTop: "12px" }}>
            <Link href="/orders" className="btn btn-sm btn-primary">
              View My Order History
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
