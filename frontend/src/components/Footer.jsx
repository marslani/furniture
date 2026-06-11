// import React, { useState } from "react";
// import "./Footer.css";

// function Footer() {
//   const currentYear = new Date().getFullYear();
//   const [email, setEmail] = useState("");

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (!email) return;
//     alert(`Subscribed with: ${email}`);
//     setEmail("");
//   };

//   return (
//     <footer className="footer">
//       <div className="footer-container">
        
//         {/* About */}
//         <div className="footer-section">
//           <h3>About Us</h3>
//           <p>
//          Our furniture collection is crafted to bring beauty, comfort, and functionality to every space with exceptional quality and timeless design.
//          <br />
//         Experience  furnishings that elevate your lifestyle and transform your home into an elegant living environment.
//           </p>
//         </div>

//         {/* Quick Links */}
//         <div className="footer-section">
//           <h3>Quick Links</h3>
//           <ul>
//             <li><a href="/">Home</a></li>
//             <li><a href="/products">Products</a></li>
//             <li><a href="/contact">Contact</a></li>
//             <li><a href="/privacy">Privacy Policy</a></li>
//           </ul>
//         </div>

//         {/* Social */}
//         <div className="footer-section">
//           <h3>Follow Us</h3>
//           <div className="social-links">
//             <a href="https://facebook.com" target="_blank" rel="noreferrer">f</a>
//             <a href="https://instagram.com" target="_blank" rel="noreferrer">📷</a>
//             <a href="https://twitter.com" target="_blank" rel="noreferrer">𝕏</a>
//             <a href="https://linkedin.com" target="_blank" rel="noreferrer">in</a>
//           </div>
//         </div>

//         {/* Newsletter */}
//         <div className="footer-section">
//           <h3>Newsletter</h3>
//           <form className="newsletter-form" onSubmit={handleSubmit}>
//             <input
//               type="email"
//               placeholder="Your email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//             <button type="submit">Subscribe</button>
//           </form>
//         </div>
//       </div>

//       <div className="footer-bottom">
//         <p>&copy; {currentYear} Style-Santurey. All rights reserved.</p>
//       </div>
//     </footer>
//   );
// }

// export default Footer;

































import React, { useState } from "react";
import "./Footer.css";

function Footer() {
  const year = new Date().getFullYear();
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    alert(`Subscribed Successfully: ${email}`);
    setEmail("");
  };

  return (
    <footer className="footer">
      <div className="footer-glow"></div>

      <div className="footer-container">

        {/* About */}
        <div className="footer-section fade-up">
          <h3>About Us</h3>
          <p>
            Premium furniture crafted with modern elegance, comfort and timeless luxury.
            Transforming homes into stylish living spaces with high-end design quality.
          </p>
        </div>

        {/* Links */}
        <div className="footer-section fade-up">
          <h3>Quick Links</h3>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/products">Products</a></li>
            <li><a href="/contact">Contact</a></li>
            <li><a href="/privacy">Privacy</a></li>
          </ul>
        </div>

        {/* Social */}
        <div className="footer-section fade-up">
          <h3>Follow</h3>
          <div className="social-links">
            <a href="#">f</a>
            <a href="#">📷</a>
            <a href="#">𝕏</a>
            <a href="#">in</a>
          </div>
        </div>

        {/* Newsletter */}
        <div className="footer-section fade-up">
          <h3>Newsletter</h3>
          <form className="newsletter" onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit">Join</button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {year} Style Santurey • All Rights Reserved</p>
      </div>
    </footer>
  );
}

export default Footer;