import "./globals.css";
import "../styles/sections.css";
import "../styles/pages.css";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";

/*
  Root Layout Component (src/app/layout.js)
  Wraps every page in Next.js App Router with AuthProvider, CartProvider,
  Navbar, and Footer.
*/
export const metadata = {
  title: "Foodie Express | Online Food Delivery Website",
  description:
    "Order fresh biryani, pizza, burgers, Chinese, North Indian curries, desserts, and beverages online with Foodie Express."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <CartProvider>
            <div className="app-wrapper">
              <Navbar />
              <main className="main-content">{children}</main>
              <Footer />
            </div>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
