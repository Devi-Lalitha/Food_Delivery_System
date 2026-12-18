"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Categories from "../../components/Categories";
import FoodMenu from "../../components/FoodMenu";
import { categories } from "../../data/foodData";
import { useCart } from "../../context/CartContext";

/*
  Menu Page Content (uses useSearchParams inside Suspense)
  Supports searching food by name, filtering by category, and adding items to cart.
*/
function MenuContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const { foods, addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    const paramCategory = searchParams.get("category");
    if (paramCategory) {
      setSelectedCategory(paramCategory);
    }
  }, [searchParams]);

  // Filter foods by category and search input
  const filteredFoods = foods.filter((item) => {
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
      <section className="page-banner">
        <div className="container">
          <h1>Explore Our Food Menu</h1>
          <p>
            Browse all {foods.length} freshly cooked dishes, filter by category,
            or search by name.
          </p>
        </div>
      </section>

      <Categories
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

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
    </>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <section className="section">
          <div className="container">Loading menu...</div>
        </section>
      }
    >
      <MenuContent />
    </Suspense>
  );
}
