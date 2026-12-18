import React from "react";

/*
  About Component
  Highlights Foodie Express's food quality, express delivery, and customer satisfaction.
*/
export default function About() {
  return (
    <section id="about" className="section section-dark">
      <div className="container about-container">
        <div className="about-image-box">
          <img
            src="/images/paneer-pizza.jpg"
            alt="Freshly baked Tandoori Paneer Pizza at Foodie Express"
            className="about-image"
          />
        </div>

        <div className="about-content">
          <span className="section-tag">Our Story</span>
          <h2 className="section-title text-white">About Foodie Express</h2>
          <p className="text-muted-light">
            At <strong>Foodie Express</strong>, we believe great food should
            arrive steaming hot without compromising on hygiene or flavor. Every
            dish is prepared fresh to order by experienced chefs using quality
            spices and farm-fresh ingredients.
          </p>
          <p className="text-muted-light">
            With our dedicated 30-minute delivery riders and customer-first
            support, we make sure every lunch, family dinner, and late-night
            craving ends with complete satisfaction.
          </p>

          <div className="about-highlights">
            <div className="highlight-box">
              <strong>Fresh Quality</strong>
              <span>Cooked to order with authentic ingredients</span>
            </div>
            <div className="highlight-box">
              <strong>30-Min Delivery</strong>
              <span>Temperature-sealed doorstep service</span>
            </div>
            <div className="highlight-box">
              <strong>Top Rated</strong>
              <span>4.9/5 average customer satisfaction</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
