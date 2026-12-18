import React from "react";
import Link from "next/link";

/*
  Footer Component
  Displays brand summary, quick navigation links, contact details, and account links.
*/
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="logo">
            <span>
              Foodie <span className="logo-accent">Express</span>
            </span>
          </Link>
          <p>
            Delivering hot, fresh, and hygienic meals from our kitchen straight
            to your doorstep every single day.
          </p>
        </div>

        <div className="footer-col">
          <h3>Quick Links</h3>
          <ul className="footer-links-list">
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/menu">Food Menu</Link>
            </li>
            <li>
              <Link href="/cart">Cart &amp; Checkout</Link>
            </li>
            <li>
              <Link href="/#about">About Us</Link>
            </li>
            <li>
              <Link href="/#contact">Contact</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Contact Info</h3>
          <ul className="footer-contact-list">
            <li>
              Phone: <a href="tel:+919876543210">+91 98765 43210</a>
            </li>
            <li>
              Email:{" "}
              <a href="mailto:support@foodieexpress.in">
                support@foodieexpress.in
              </a>
            </li>
            <li>Address: 42 MG Road, Indiranagar, Bengaluru 560038</li>
            <li>Hours: Open Daily, 10:00 AM - 11:30 PM</li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Account</h3>
          <div className="social-links">
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
            <Link href="/customer/dashboard">Customer Dashboard</Link>
            <Link href="/orders">My Orders</Link>
            <Link href="/admin">Admin Portal</Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          &copy; 2026 Foodie Express. Built with Next.js App Router, React JS,
          FastAPI &amp; SQLite.
        </p>
      </div>
    </footer>
  );
}
