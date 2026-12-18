"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { categories as defaultCategories } from "../data/foodData";

/*
  Categories Component (Reusable)
  Always falls back to defaultCategories so categories.map() never fails.
*/
export default function Categories({
  categories = defaultCategories,
  selectedCategory = "All",
  onSelectCategory
}) {
  const router = useRouter();
  const safeCategories =
    Array.isArray(categories) && categories.length > 0
      ? categories
      : defaultCategories;

  const handleCategoryClick = (categoryName) => {
    if (onSelectCategory) {
      onSelectCategory(categoryName);
    } else {
      router.push(`/menu?category=${encodeURIComponent(categoryName)}`);
    }
  };

  return (
    <section id="categories" className="section section-light">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Browse Categories</span>
          <h2 className="section-title">Explore Delicious Categories</h2>
          <p className="section-subtitle">
            Select a category to jump straight to your favorite cuisines.
          </p>
        </div>

        <div className="categories-grid">
          {safeCategories.map((category) => (
            <button
              key={category.name}
              type="button"
              className={`category-card ${
                selectedCategory === category.name ? "active" : ""
              }`}
              onClick={() => handleCategoryClick(category.name)}
            >
              <img
                src={category.image}
                alt={category.name}
                className="category-thumb"
              />
              <div className="category-info">
                <h3>{category.name}</h3>
                <span>{category.subtitle}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
