import React from "react";
import Link from "next/link";

/*
  Hero Component
  Displays the welcome headline, call-to-action buttons (Order Now & Explore Menu),
  quick service stats, and featured food image.
*/
export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="container hero-container">
        <div className="hero-content">
          <span className="hero-badge">Hot &amp; Fresh Delivery in 30 Mins</span>
          <h1 className="hero-title">
            Welcome to <span className="text-orange">Foodie Express</span>
          </h1>
          <p className="hero-description">
            Craving aromatic biryani, cheesy wood-fired pizza, juicy burgers, or
            rich North Indian curries? Order freshly prepared meals from our
            kitchen and enjoy fast doorstep delivery.
          </p>

          <div className="hero-buttons">
            <Link href="/cart" className="btn btn-primary">
              Order Now
            </Link>
            <Link href="/menu" className="btn btn-outline">
              Explore Menu
            </Link>
          </div>

          <div className="hero-stats">
            <div className="stat-item">
              <strong>30 Min</strong>
              <span>Fast Delivery</span>
            </div>
            <div className="stat-item">
              <strong>12+</strong>
              <span>Fresh Dishes</span>
            </div>
            <div className="stat-item">
              <strong>4.9 &#9733;</strong>
              <span>Customer Rating</span>
            </div>
          </div>
        </div>

        <div className="hero-image-box">
          <img
            src="/images/hero-food.jpg"
            alt="Assorted delicious meals from Foodie Express"
            className="hero-image"
          />
        </div>
      </div>
    </section>
  );
}
