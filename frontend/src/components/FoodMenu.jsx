"use client";

import React from "react";
import FoodCard from "./FoodCard";
import { categories as defaultCategories } from "../data/foodData";

/*
  FoodMenu Component
  Displays category filter buttons, a search box, and the filtered list of food cards.
  Uses safe array fallbacks so categories.map() and foods.map() never fail.
*/
export default function FoodMenu({
  foods = [],
  categories = defaultCategories,
  selectedCategory = "All",
  searchText = "",
  onSelectCategory = () => {},
  onSearchChange = () => {},
  onAddToCart = () => {},
  onResetFilters = () => {}
}) {
  const safeCategories =
    Array.isArray(categories) && categories.length > 0
      ? categories
      : defaultCategories;
  const safeFoods = Array.isArray(foods) ? foods : [];

  return (
    <section id="menu" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Our Menu</span>
          <h2 className="section-title">Fresh &amp; Popular Dishes</h2>
          <p className="section-subtitle">
            Search by dish name or filter by category to find your perfect meal.
          </p>
        </div>

        {/* Category Filter Buttons & Search Input */}
        <div className="menu-controls">
          <div className="filter-buttons" role="group" aria-label="Food Categories">
            {safeCategories.map((category) => (
              <button
                key={category.name}
                type="button"
                className={`filter-btn ${
                  selectedCategory === category.name ? "active" : ""
                }`}
                onClick={() => onSelectCategory(category.name)}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="search-box">
            <label htmlFor="menu-search" className="sr-only">
              Search food by name
            </label>
            <input
              id="menu-search"
              type="text"
              className="search-input"
              placeholder="Search food by name..."
              value={searchText}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>
        </div>

        {/* Conditional Rendering: Show matching food items or an empty state */}
        {safeFoods.length > 0 ? (
          <div className="food-grid">
            {safeFoods.map((food) => (
              <FoodCard
                key={food.id}
                food={food}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="empty-menu-state">
            <h3>No food items found</h3>
            <p>
              We couldn&apos;t find any dishes matching &ldquo;{searchText}&rdquo;
              {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onResetFilters}
            >
              Show All Dishes
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
