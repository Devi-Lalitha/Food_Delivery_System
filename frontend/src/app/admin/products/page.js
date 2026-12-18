"use client";

import React, { useState } from "react";
import Link from "next/link";
import ProtectedRoute from "../../../components/ProtectedRoute";
import { categories } from "../../../data/foodData";
import { useCart } from "../../../context/CartContext";
import {
  createAdminProductApi,
  deleteAdminProductApi,
  updateAdminProductApi
} from "../../../lib/api";

/*
  Admin Products Page (src/app/admin/products/page.js)
  Allows verified admins to add, edit, and delete food products in SQLite.
*/
function AdminProductsContent() {
  const { foods, refreshProducts, showNotification } = useCart();

  const availableCategories = categories
    .filter((cat) => cat.name !== "All")
    .map((cat) => cat.name);

  const emptyForm = {
    name: "",
    category: availableCategories[0] || "Biryani",
    price: "",
    image: "/images/hero-food.jpg",
    description: "",
    popular: false
  };

  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleInputChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (formError) setFormError("");
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    if (
      formData.name.trim().length < 2 ||
      Number(formData.price) <= 0 ||
      formData.description.trim().length < 5
    ) {
      setFormError(
        "Please enter a food name (min 2 chars), a price > 0, and a description (min 5 chars)."
      );
      return;
    }

    setSaving(true);
    setFormError("");
    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      price: Number(formData.price),
      image: formData.image.trim() || "/images/hero-food.jpg",
      description: formData.description.trim(),
      popular: Boolean(formData.popular)
    };

    try {
      if (editingId !== null) {
        await updateAdminProductApi(editingId, payload);
        showNotification(`${payload.name} updated successfully!`, "success");
        setEditingId(null);
      } else {
        await createAdminProductApi(payload);
        showNotification(`${payload.name} added to menu!`, "success");
      }

      setFormData(emptyForm);
      await refreshProducts();
    } catch (error) {
      setFormError(error.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (food) => {
    setEditingId(food.id);
    setFormData({
      name: food.name,
      category: food.category,
      price: String(food.price),
      image: food.image,
      description: food.description,
      popular: Boolean(food.popular)
    });
    setFormError("");
  };

  const handleDeleteClick = async (food) => {
    try {
      await deleteAdminProductApi(food.id);
      showNotification(`${food.name} deleted.`, "error");
      if (editingId === food.id) {
        setEditingId(null);
        setFormData(emptyForm);
      }
      await refreshProducts();
    } catch (error) {
      showNotification(error.message || "Failed to delete product.", "error");
    }
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Manage Food Products</h1>
          <p>Add new dishes, update prices/descriptions, or remove menu items.</p>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="subnav-bar">
            <Link href="/admin" className="subnav-link">
              Dashboard
            </Link>
            <Link href="/admin/products" className="subnav-link active">
              Manage Products
            </Link>
            <Link href="/admin/orders" className="subnav-link">
              Manage Orders
            </Link>
            <Link href="/admin/users" className="subnav-link">
              Registered Customers
            </Link>
          </div>

          <div className="admin-grid">
            <div className="admin-panel-card">
              <h3 style={{ marginBottom: "16px" }}>
                {editingId !== null ? "Edit Product" : "Add New Product"}
              </h3>

              <form className="form-grid" onSubmit={handleFormSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="foodName">
                    Food Name <span className="required">*</span>
                  </label>
                  <input
                    id="foodName"
                    name="name"
                    type="text"
                    placeholder="e.g., Paneer Tikka Roll"
                    value={formData.name}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="foodCategory">Category</label>
                    <select
                      id="foodCategory"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                    >
                      {availableCategories.map((catName) => (
                        <option key={catName} value={catName}>
                          {catName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="foodPrice">
                      Price (&#8377;) <span className="required">*</span>
                    </label>
                    <input
                      id="foodPrice"
                      name="price"
                      type="number"
                      min="1"
                      placeholder="e.g., 160"
                      value={formData.price}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="foodImage">Image Path</label>
                  <input
                    id="foodImage"
                    name="image"
                    type="text"
                    placeholder="/images/hero-food.jpg"
                    value={formData.image}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="foodDescription">
                    Description <span className="required">*</span>
                  </label>
                  <textarea
                    id="foodDescription"
                    name="description"
                    rows="3"
                    placeholder="Short appetizing description"
                    value={formData.description}
                    onChange={handleInputChange}
                  />
                </div>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "0.9rem",
                    fontWeight: 600
                  }}
                >
                  <input
                    type="checkbox"
                    name="popular"
                    checked={formData.popular}
                    onChange={handleInputChange}
                  />
                  Mark as Popular Dish
                </label>

                {formError && (
                  <div className="form-alert error" role="alert">
                    {formError}
                  </div>
                )}

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="submit"
                    className="btn btn-primary btn-submit"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId !== null
                      ? "Save Changes"
                      : "Add Product"}
                  </button>
                  {editingId !== null && (
                    <button
                      type="button"
                      className="btn btn-outline-dark"
                      onClick={() => {
                        setEditingId(null);
                        setFormData(emptyForm);
                        setFormError("");
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="admin-panel-card">
              <div className="admin-panel-header">
                <h3>All Menu Products ({foods.length})</h3>
              </div>

              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {foods.map((food) => (
                      <tr key={food.id}>
                        <td>
                          <img
                            src={food.image}
                            alt={food.name}
                            className="admin-food-thumb"
                          />
                        </td>
                        <td>
                          <strong>{food.name}</strong>
                        </td>
                        <td>{food.category}</td>
                        <td>&#8377;{food.price}</td>
                        <td>
                          <div className="admin-actions">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-dark"
                              onClick={() => handleEditClick(food)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-danger-outline"
                              onClick={() => handleDeleteClick(food)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function AdminProductsPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminProductsContent />
    </ProtectedRoute>
  );
}
