"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

/*
  Navbar Component (Client Component)
  Provides Home, Menu, About, Contact, Login, Register, Cart links,
  plus authenticated user name, role dashboard link, and Logout button.
*/
export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const { user, isAdmin, isCustomer, logout } = useAuth();
  const { totalCartItems, showNotification } = useCart();

  const closeMenu = () => setIsMobileMenuOpen(false);

  const handleLogout = async () => {
    await logout();
    closeMenu();
    showNotification("You have been logged out.", "success");
    router.push("/");
  };

  const publicLinks = [
    { label: "Home", href: "/" },
    { label: "Menu", href: "/menu" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" }
  ];

  return (
    <header className="navbar">
      <div className="container nav-container">
        {/* Brand Logo */}
        <Link href="/" className="logo" onClick={closeMenu}>
          <span className="logo-icon" aria-hidden="true">
            &#127869;
          </span>
          <span>
            Foodie <span className="logo-accent">Express</span>
          </span>
        </Link>

        {/* Main Navigation Links */}
        <nav
          className={`nav-menu ${isMobileMenuOpen ? "active" : ""}`}
          aria-label="Main Navigation"
        >
          <ul className="nav-links">
            {publicLinks.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.includes("#") && pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`nav-link ${isActive ? "active" : ""}`}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}

            {isCustomer && (
              <>
                <li>
                  <Link
                    href="/customer/dashboard"
                    className={`nav-link ${
                      pathname === "/customer/dashboard" ? "active" : ""
                    }`}
                    onClick={closeMenu}
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href="/orders"
                    className={`nav-link ${
                      pathname === "/orders" ? "active" : ""
                    }`}
                    onClick={closeMenu}
                  >
                    Orders
                  </Link>
                </li>
                <li>
                  <Link
                    href="/profile"
                    className={`nav-link ${
                      pathname === "/profile" ? "active" : ""
                    }`}
                    onClick={closeMenu}
                  >
                    Profile
                  </Link>
                </li>
              </>
            )}

            {isAdmin && (
              <li>
                <Link
                  href="/admin"
                  className={`nav-link ${
                    pathname.startsWith("/admin") ? "active" : ""
                  }`}
                  onClick={closeMenu}
                >
                  Admin
                </Link>
              </li>
            )}

            {/* Mobile-only auth actions */}
            {isMobileMenuOpen && !user && (
              <>
                <li>
                  <Link href="/login" className="nav-link" onClick={closeMenu}>
                    Login
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register"
                    className="nav-link"
                    onClick={closeMenu}
                  >
                    Register
                  </Link>
                </li>
              </>
            )}

            {isMobileMenuOpen && user && (
              <li>
                <button
                  type="button"
                  className="nav-link"
                  style={{ background: "none", border: "none", cursor: "pointer" }}
                  onClick={handleLogout}
                >
                  Logout ({user.full_name.split(" ")[0]})
                </button>
              </li>
            )}
          </ul>
        </nav>

        {/* Right Actions: Auth Links / Current User + Cart */}
        <div className="nav-actions">
          {user ? (
            <div className="nav-user-pill">
              <span>
                Hi, {user.full_name.split(" ")[0]} ({user.role})
              </span>
              <button
                type="button"
                className="nav-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link href="/login" className="nav-auth-link">
                Login
              </Link>
              <Link href="/register" className="nav-auth-link">
                Register
              </Link>
            </>
          )}

          <Link
            href="/cart"
            className="cart-nav-btn"
            aria-label={`Shopping Cart with ${totalCartItems} items`}
            onClick={closeMenu}
          >
            <span aria-hidden="true">&#128722;</span>
            <span>Cart</span>
            <span className="cart-badge">{totalCartItems}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={isMobileMenuOpen}
          >
            &#9776;
          </button>
        </div>
      </div>
    </header>
  );
}
