

// import React, { useState, useEffect } from "react";
// import { Link, useParams } from "react-router-dom";
// import {
//   FaHeart,
//   FaShoppingCart,
//   FaMinus,
//   FaPlus,
//   FaShieldAlt,
//   FaTruck,
//   FaStar,
//   FaAward,
//   FaGem,
// } from "react-icons/fa";

// import { useCart } from "../context/CartContext";
// import { productAPI, getMediaUrl } from "../services/api";

// import "./ProductDetail.css";

// function ProductDetail() {
//   const { id } = useParams();

//   const [product, setProduct] = useState(null);
//   const [quantity, setQuantity] = useState(1);

//   const {
//     addToCart,
//     toggleWishlist,
//     isWishlisted,
//   } = useCart();

//   useEffect(() => {
//     const loadProduct = async () => {
//       try {
//         const res = await productAPI.getById(id);
//         setProduct(res.data);
//       } catch (err) {
//         console.log(err);
//       }
//     };

//     loadProduct();
//   }, [id]);

//   if (!product) {
//     return (
//       <div className="loading-page">
//         <div className="luxury-loader"></div>
//       </div>
//     );
//   }

//   const wishlisted = isWishlisted(
//     product._id || product.id
//   );

//   const oldPrice = product.oldPrice;
//   const hasDiscount = oldPrice && oldPrice > product.price;
//   const discountPercentage = hasDiscount
//     ? Math.round(((oldPrice - product.price) / oldPrice) * 100)
//     : 0;

//   const handleCart = () => {
//     const quantityToAdd = Math.min(quantity, product.stock ?? quantity)
//     if (quantityToAdd <= 0) {
//       window.alert('This product is out of stock.')
//       return
//     }
//     addToCart({
//       ...product,
//       quantity: quantityToAdd,
//     });
//   };

//   return (
//     <section className="product-detail-page">

//       <div className="luxury-bg"></div>

//       <div className="breadcrumb">
//         <Link to="/">Home</Link>
//         <span>/</span>
//         <Link to="/products">Products</Link>
//         <span>/</span>
//         {product.name}
//       </div>

//       <div className="product-detail-container">

//         <div className="product-gallery">

//           <div className="premium-badge">
//             <FaAward />
//             Premium
//           </div>

//           <div className="image-card">

//             <div className="shine"></div>

//             <img
//               src={getMediaUrl(product.image)}
//               alt={product.name}
//             />
//           </div>

//         </div>

//         <div className="product-details">

//           <div className="category-tag">
//             <FaGem />
//             {typeof product.category === 'object' ? product.category?.name : product.category}
//           </div>

//           <h1>{product.name}</h1>

//           <div className="rating">
//             <FaStar />
//             <FaStar />
//             <FaStar />
//             <FaStar />
//             <FaStar />
//             <span>(4.9 Luxury Rating)</span>
//           </div>

//           <div className="price-block">
//             <div className="price-top">
//               <span className="current-price">Rs. {product.price}</span>
//               {hasDiscount && (
//                 <span className="discount-badge">{discountPercentage}% OFF</span>
//               )}
//             </div>
//             {hasDiscount && (
//               <div className="old-price-row">
//                 <span className="old-price">Rs. {oldPrice}</span>
//               </div>
//             )}
//           </div>

//           <p className="description">
//             {product.description}
//           </p>

//           {product.material && (
//             <div className="material-info">
//               <strong>Material:</strong> {typeof product.material === 'object' ? product.material?.name : product.material}
//             </div>
//           )}

//           <div className="stock">
//             In Stock : {product.stock || 0}
//           </div>

//           <div className="quantity-box">
//             <button
//               onClick={() =>
//                 setQuantity(
//                   Math.max(1, quantity - 1)
//                 )
//               }
//               aria-label="Decrease quantity"
//             >
//               <FaMinus />
//             </button>

//             <span>{quantity}</span>

//             <button
//               onClick={() =>
//                 setQuantity(prev => Math.min(prev + 1, product.stock || prev + 1))
//               }
//               disabled={product.stock ? quantity >= product.stock : false}
//               aria-label="Increase quantity"
//             >
//               <FaPlus />
//             </button>
//           </div>

//           <div className="action-buttons">

//             <button
//               className="cart-btn"
//               onClick={handleCart}
//               disabled={product.stock === 0}
//             >
//               <FaShoppingCart />
//               {product.stock === 0 ? 'Out of Stock' : 'Add To Cart'}
//             </button>

//             <button
//               className={`wishlist-btn ${
//                 wishlisted ? "active" : ""
//               }`}
//               onClick={() =>
//                 toggleWishlist(product)
//               }
//             >
//               <FaHeart />
//             </button>

//           </div>

//           <div className="specs-grid">

//             <div className="spec-card">
//               <FaTruck />
//               <h4>Fast Delivery</h4>
//               <p>Worldwide Shipping</p>
//             </div>

//             <div className="spec-card">
//               <FaShieldAlt />
//               <h4>Warranty</h4>
//               <p>Premium Protection</p>
//             </div>

//           </div>

//         </div>

//       </div>
//     </section>
//   );
// }

// export default ProductDetail;

















import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FaHeart,
  FaShoppingCart,
  FaMinus,
  FaPlus,
  FaShieldAlt,
  FaTruck,
  FaStar,
  FaAward,
  FaGem,
} from "react-icons/fa";

import { useCart } from "../context/CartContext";
import { productAPI, getMediaUrl } from "../services/api";

import "./ProductDetail.css";

function ProductDetail() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useCart();

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await productAPI.getById(id);
        setProduct(res.data);
      } catch (err) {
        console.log(err);
      }
    };

    loadProduct();
  }, [id]);

  if (!product) {
    return (
      <div className="loading-page">
        <div className="luxury-loader"></div>
      </div>
    );
  }

  const wishlisted = isWishlisted(
    product._id || product.id
  );

  const handleCart = () => {
    const quantityToAdd = Math.min(quantity, product.stock ?? quantity)
    if (quantityToAdd <= 0) {
      window.alert('This product is out of stock.')
      return
    }
    addToCart({
      ...product,
      quantity: quantityToAdd,
    });
  };

  return (
    <section className="product-detail-page">

      <div className="luxury-bg"></div>

      <div className="breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/products">Products</Link>
        <span>/</span>
        {product.name}
      </div>

      <div className="product-detail-container">

        <div className="product-gallery">

          <div className="premium-badge">
            <FaAward />
            Premium
          </div>

          <div className="image-card">

            <div className="shine"></div>

            <img
              src={getMediaUrl(product.image)}
              alt={product.name}
            />
          </div>

        </div>

        <div className="product-details">

          <div className="category-tag">
            <FaGem />
            {typeof product.category === 'object' ? product.category?.name : product.category}
          </div>

          <h1>{product.name}</h1>

          <div className="rating">
            <FaStar />
            <FaStar />
            <FaStar />
            <FaStar />
            <FaStar />
            <span>(4.9 Luxury Rating)</span>
          </div>

          <div className="price-tag">
            ${product.price}
          </div>

          <p className="description">
            {product.description}
          </p>

          {product.material && (
            <div className="material-info">
              <strong>Material:</strong> {typeof product.material === 'object' ? product.material?.name : product.material}
            </div>
          )}

          <div className="stock">
            In Stock : {product.stock || 0}
          </div>

          <div className="quantity-box">
            <button
              onClick={() =>
                setQuantity(
                  Math.max(1, quantity - 1)
                )
              }
              aria-label="Decrease quantity"
            >
              <FaMinus />
            </button>

            <span>{quantity}</span>

            <button
              onClick={() =>
                setQuantity(prev => Math.min(prev + 1, product.stock || prev + 1))
              }
              disabled={product.stock ? quantity >= product.stock : false}
              aria-label="Increase quantity"
            >
              <FaPlus />
            </button>
          </div>

          <div className="action-buttons">

            <button
              className="cart-btn"
              onClick={handleCart}
              disabled={product.stock === 0}
            >
              <FaShoppingCart />
              {product.stock === 0 ? 'Out of Stock' : 'Add To Cart'}
            </button>

            <button
              className={`wishlist-btn ${
                wishlisted ? "active" : ""
              }`}
              onClick={() =>
                toggleWishlist(product)
              }
            >
              <FaHeart />
            </button>

          </div>

          <div className="specs-grid">

            <div className="spec-card">
              <FaTruck />
              <h4>Fast Delivery</h4>
              <p>Worldwide Shipping</p>
            </div>

            <div className="spec-card">
              <FaShieldAlt />
              <h4>Warranty</h4>
              <p>Premium Protection</p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

export default ProductDetail;