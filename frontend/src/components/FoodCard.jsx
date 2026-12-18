"use client";

import React from "react";

/*
  FoodCard Component (Reusable)
  Receives a single food item object and an onAddToCart callback via props.
*/
export default function FoodCard({ food, onAddToCart }) {
  return (
    <article className="food-card">
      <div className="food-image-wrapper">
        <img
          src={food.image}
          alt={food.name}
          className="food-image"
        />
        <span className="food-category-badge">{food.category}</span>
      </div>

      <div className="food-card-body">
        <div className="food-title-row">
          <h3 className="food-title">{food.name}</h3>
          <span className="food-price">&#8377;{food.price}</span>
        </div>

        <p className="food-description">{food.description}</p>

        <button
          type="button"
          className="add-to-cart-btn"
          onClick={() => onAddToCart(food)}
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}
