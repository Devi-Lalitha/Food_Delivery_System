"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

/*
  Login Page (src/app/login/page.js)
  Authenticates via FastAPI POST /auth/login using HTTP-only JWT cookies.
  Frontend role selection never grants permissions—FastAPI verifies the
  user's actual stored role in SQLite.
*/
export default function LoginPage() {
  const router = useRouter();
  const { user, authLoading, login } = useAuth();
  const { showNotification } = useCart();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    selectedRole: "customer"
  });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, redirect to the user's real role dashboard
  useEffect(() => {
    if (!authLoading && user) {
      router.replace(user.role === "admin" ? "/admin" : "/customer/dashboard");
    }
  }, [authLoading, user, router]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (authError) setAuthError("");
  };

  const validateForm = () => {
    const newErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (formData.password.trim() === "") {
      newErrors.password = "Please enter your password.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setAuthError("");

    try {
      const authenticatedUser = await login({
        email: formData.email.trim(),
        password: formData.password,
        expectedRole: formData.selectedRole
      });

      showNotification(
        `Welcome back, ${authenticatedUser.full_name}!`,
        "success"
      );

      if (authenticatedUser.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/customer/dashboard");
      }
    } catch (error) {
      setAuthError(error.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Sign In to Foodie Express</h1>
          <p>
            Log in securely using your Foodie Express customer or administrator
            account.
          </p>
        </div>
      </section>

      <section className="section section-light">
        <div className="container auth-wrapper">
          <div className="auth-card">
            <div style={{ textAlign: "center", marginBottom: "22px" }}>
              <div
                className="logo"
                style={{
                  color: "var(--text-dark)",
                  justifyContent: "center",
                  marginBottom: "8px"
                }}
              >
                <span className="logo-icon" aria-hidden="true">
                  &#127869;
                </span>
                <span>
                  Foodie <span className="logo-accent">Express</span>
                </span>
              </div>
              <h2>Account Login</h2>
            </div>

            <form className="form-grid" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label>Login As</label>
                <div className="role-selector" role="group" aria-label="Login type">
                  <button
                    type="button"
                    className={`role-option-btn ${
                      formData.selectedRole === "customer" ? "active" : ""
                    }`}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        selectedRole: "customer"
                      }))
                    }
                  >
                    Login as Customer
                  </button>
                  <button
                    type="button"
                    className={`role-option-btn ${
                      formData.selectedRole === "admin" ? "active" : ""
                    }`}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        selectedRole: "admin"
                      }))
                    }
                  >
                    Login as Admin
                  </button>
                </div>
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

              <div className="form-group">
                <label htmlFor="password">
                  Password <span className="required">*</span>
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className={errors.password ? "input-error" : ""}
                />
                <span className="error-text">{errors.password || ""}</span>
              </div>

              {authError && (
                <div className="form-alert error" role="alert">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-submit"
                disabled={submitting}
              >
                {submitting ? "Signing In..." : "Login"}
              </button>
            </form>

            <p className="auth-switch">
              Don&apos;t have an account?{" "}
              <Link href="/register">Register</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
