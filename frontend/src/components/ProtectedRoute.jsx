"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

/*
  ProtectedRoute Component (src/components/ProtectedRoute.jsx)
  Handles frontend UX route guards:
  - Shows a loading state while /auth/me is checked
  - Redirects unauthenticated visitors to /login
  - Redirects customers away from admin-only pages
  - Redirects admins away from customer-only pages
  Note: FastAPI independently enforces role permissions on every API route.
*/
export default function ProtectedRoute({ allowedRole, children }) {
  const router = useRouter();
  const { user, authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (allowedRole && user.role !== allowedRole) {
      router.replace(user.role === "admin" ? "/admin" : "/customer/dashboard");
    }
  }, [authLoading, user, allowedRole, router]);

  if (authLoading) {
    return (
      <section className="section section-light">
        <div className="container">
          <div className="auth-card" style={{ textAlign: "center" }}>
            <h3>Checking authentication...</h3>
            <p style={{ color: "#5c606e" }}>
              Please wait while we verify your session.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!user || (allowedRole && user.role !== allowedRole)) {
    return (
      <section className="section section-light">
        <div className="container">
          <div className="auth-card" style={{ textAlign: "center" }}>
            <h3>Redirecting...</h3>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
