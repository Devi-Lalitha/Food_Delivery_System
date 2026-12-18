"use client";

import React, { useState } from "react";
import Link from "next/link";
import Hero from "../components/Hero";
import Categories from "../components/Categories";
import FoodMenu from "../components/FoodMenu";
import About from "../components/About";
import {
  categories,
  whyChooseUsItems,
  customerReviews
} from "../data/foodData";
import { useCart } from "../context/CartContext";

/*
  Homepage (src/app/page.js)
  Public landing page accessible without login:
  - Hero section
  - Food categories
  - Interactive Food menu with search and category filters
  - Why Choose Us section
  - Customer reviews
  - About Us section
  - Contact & Quick Order section
*/
export default function HomePage() {
  const { foods, addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchText, setSearchText] = useState("");

  const filteredFoods = (Array.isArray(foods) ? foods : []).filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchText.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleResetFilters = () => {
    setSelectedCategory("All");
    setSearchText("");
  };

  return (
    <>
      <Hero />

      {/* Food Categories (connected to the menu filter below) */}
      <Categories
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Interactive Food Menu with Search & Category Filters */}
      <FoodMenu
        foods={filteredFoods}
        categories={categories}
        selectedCategory={selectedCategory}
        searchText={searchText}
        onSelectCategory={setSelectedCategory}
        onSearchChange={setSearchText}
        onAddToCart={addToCart}
        onResetFilters={handleResetFilters}
      />

      {/* Why Choose Us Section */}
      <section id="why-us" className="section section-light">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Why Foodie Express</span>
            <h2 className="section-title">Why Choose Us</h2>
            <p className="section-subtitle">
              Fast delivery, hygienic kitchens, and restaurant-grade taste in
              every box.
            </p>
          </div>

          <div className="features-grid">
            {whyChooseUsItems.map((feature) => (
              <article key={feature.id} className="feature-card">
                <div className="feature-icon" aria-hidden="true">
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section id="reviews" className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Testimonials</span>
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-subtitle">
              Real feedback from hungry customers across the city.
            </p>
          </div>

          <div className="reviews-grid">
            {customerReviews.map((review) => (
              <article key={review.id} className="review-card">
                <div>
                  <div
                    className="review-stars"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {"★".repeat(review.rating)}
                  </div>
                  <p className="review-text">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <div className="review-author">
                  <div>
                    <strong>{review.name}</strong>
                    <span>{review.location}</span>
                  </div>
                  <span className="review-dish-tag">{review.dish}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <About />

      {/* Contact & Order Section */}
      <section id="contact" className="section section-light">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Contact &amp; Order</span>
            <h2 className="section-title">Contact Foodie Express</h2>
            <p className="section-subtitle">
              Have a question about an order, catering, or ready to check out?
              Reach out or head straight to your cart.
            </p>
          </div>

          <div className="contact-grid">
            <div className="contact-card">
              <h3>Call Us</h3>
              <p>Customer Support: +91 98765 43210</p>
              <p>Open Daily: 10:00 AM - 11:30 PM</p>
            </div>
            <div className="contact-card">
              <h3>Email Support</h3>
              <p>support@foodieexpress.in</p>
              <p>We reply to inquiries within 1 hour.</p>
            </div>
            <div className="contact-card">
              <h3>Ready to Order?</h3>
              <p>42 MG Road, Indiranagar, Bengaluru 560038</p>
              <div style={{ marginTop: "12px" }}>
                <Link href="/cart" className="btn btn-sm btn-primary">
                  Go to Cart &amp; Order
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
