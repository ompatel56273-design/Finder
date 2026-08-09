import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleMap, Marker, useLoadScript, Circle } from "@react-google-maps/api";
import { motion } from "framer-motion";
import "./User.css";
import axios from "axios";

const libraries = ["places"];

const RADIUS_OPTIONS = [
  { label: "500 m", value: 500 },
  { label: "1 km", value: 1000 },
  { label: "1.5 km", value: 1500 },
  { label: "2 km", value: 2000 },
  { label: "2.5 km", value: 2500 },
  { label: "3 km", value: 3000 },
  { label: "4 km", value: 4000 },
  { label: "5 km", value: 5000 },
  { label: "6 km", value: 6000 },
  { label: "7 km", value: 7000 },
  { label: "8 km", value: 8000 },
  { label: "9 km", value: 9000 },
  { label: "10 km", value: 10000 },
];

const CATEGORY_CONFIG = {
  agriculture: { icon: "🌾", label: "Agriculture", cssClass: "cat-agriculture" },
  architecture: { icon: "🏗️", label: "Architecture", cssClass: "cat-architecture" },
  electric: { icon: "⚡", label: "Electric", cssClass: "cat-electric" },
  food: { icon: "🍕", label: "Food", cssClass: "cat-food" },
  medical: { icon: "💊", label: "Medical", cssClass: "cat-medical" },
  tools: { icon: "🔧", label: "Tools", cssClass: "cat-tools" },
  product: { icon: "📦", label: "Product", cssClass: "cat-product" },
};

/* Google Maps style red location pin SVG path */
const MAP_PIN_SVG = "M12 0C5.372 0 0 5.372 0 12c0 9 12 21 12 21s12-12 12-21c0-6.628-5.372-12-12-12zm0 16.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z";

function ProductDetail() {
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [circleRadius, setCircleRadius] = useState(500); // default 500 meters
  const [avgRating, setAvgRating] = useState(0);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [newRating, setNewRating] = useState(5);
  const [newReview, setNewReview] = useState("");
  const firstName = localStorage.getItem("first_name") || "User";
  const [userId, setUserId] = useState(localStorage.getItem("user_id"));

  // Auto-fetch user_id if not in localStorage (for old login sessions)
  useEffect(() => {
    if (!userId && firstName !== "User") {
      axios.post("http://localhost:5000/get-user-id", { first_name: firstName }).then(r => {
        if (r.data.user_id) { localStorage.setItem("user_id", r.data.user_id); setUserId(r.data.user_id); }
      }).catch(() => {});
    }
  }, [userId, firstName]);

  const { isLoaded } = useLoadScript({ googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY, libraries });

  // eslint-disable-next-line no-unused-vars
  const calculateDistance = useCallback((lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(3);
  }, []);

  useEffect(() => {
    const storedProduct = sessionStorage.getItem("selectedProduct");
    const storedAll = sessionStorage.getItem("allProducts");
    const storedLocation = sessionStorage.getItem("userLocation");

    if (storedProduct) {
      const prod = JSON.parse(storedProduct);
      setProduct(prod);
      if (storedAll) {
        const all = JSON.parse(storedAll);
        setSimilarProducts(all.filter((item) => (item.type === prod.type || item.shop_ID === prod.shop_ID) && (item.item_id || item.product_ID) !== (prod.item_id || prod.product_ID)).slice(0, 12));
      }
    }
    if (storedLocation) setUserLocation(JSON.parse(storedLocation));
    else navigator.geolocation.getCurrentPosition((pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }), () => {});
  }, []);

  // Load reviews when product changes
  useEffect(() => {
    if (!product) return;
    const pid = product.item_id || product.product_ID;
    if (!pid) return;
    axios.get(`http://localhost:5000/api/reviews/${product.type}/${pid}`).then(r => setReviews(r.data || [])).catch(() => {});
    axios.get(`http://localhost:5000/api/reviews/avg/${product.type}/${pid}`).then(r => { setAvgRating(r.data.avg_rating || 0); setReviewTotal(r.data.total || 0); }).catch(() => {});
    // Track view activity
    if (userId) axios.post("http://localhost:5000/api/activity/track", { user_id: userId, action_type: 'view', product_type: product.type, product_id: pid }).catch(() => {});
  }, [product, userId]);

  const handleSimilarClick = async (item) => {
    sessionStorage.setItem("selectedProduct", JSON.stringify(item));
    window.scrollTo(0, 0);
    setProduct(item);
    const storedAll = sessionStorage.getItem("allProducts");
    if (storedAll) {
      const all = JSON.parse(storedAll);
      setSimilarProducts(all.filter((p) => (p.type === item.type || p.shop_ID === item.shop_ID) && (p.item_id || p.product_ID) !== (item.item_id || item.product_ID)).slice(0, 12));
    }
    const rawPath = `${item.type}/${item.item_id || 0}`;
    navigate(`/product/${btoa(rawPath)}`, { replace: true });
  };

  if (!product) {
    return (
      <div className="fd-app">
        <div className="fd-empty" style={{ minHeight: "80vh" }}>
          <div className="fd-empty-icon">😕</div>
          <h3>Product not found</h3>
          <p>The product you're looking for doesn't exist.</p>
          <button className="fd-btn-search" onClick={() => navigate("/home")} style={{ marginTop: 16 }}>← Back to Home</button>
        </div>
      </div>
    );
  }

  const config = CATEGORY_CONFIG[product.type] || CATEGORY_CONFIG.product;
  const productLocation = { lat: parseFloat(product.latitude), lng: parseFloat(product.longitude) };
  const mapCenter = productLocation.lat && productLocation.lng ? productLocation : userLocation || { lat: 20.5937, lng: 78.9629 };

  return (
    <div className="fd-app fd-detail-page">
      {/* ── Navbar ─────────────────────────────────────────── */}
      <motion.nav className="fd-nav fd-nav-hud" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="fd-nav-brand" onClick={() => navigate("/home")} style={{ cursor: "pointer" }}>
          <span className="fd-logo-glow">🔍</span>
          <span className="fd-logo-text">FINDER AI</span>
        </div>
        <div className="fd-nav-right">
          <button className="fd-back-btn" onClick={() => navigate("/home")}>← Back</button>
          <button className="fd-back-btn fd-dd-logout" onClick={() => { localStorage.clear(); window.location.href = "/"; }}>🚪 Logout</button>
          <div className="fd-avatar">{firstName.charAt(0).toUpperCase()}</div>
        </div>
      </motion.nav>

      {/* ── Map ────────────────────────────────────────────── */}
      <div className="fd-map-wrapper">
      <motion.div className="fd-detail-map" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="fd-map-label"><span className="fd-loc-dot" /> 📍 Product Location</div>

        {isLoaded && (
          <GoogleMap mapContainerStyle={{ width: "100%", height: "100%" }} zoom={circleRadius <= 500 ? 15 : circleRadius <= 1500 ? 14 : circleRadius <= 3000 ? 13 : circleRadius <= 5000 ? 12 : 11} center={mapCenter}
            options={{ styles: [
              { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
              { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
              { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
              { featureType: "road", elementType: "geometry", stylers: [{ color: "#304a7d" }] },
              { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#255763" }] },
              { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] },
              { featureType: "poi", elementType: "geometry", stylers: [{ color: "#283d6a" }] },
              { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
            ] }}
          >
            {productLocation.lat && productLocation.lng && (
              <Marker position={productLocation} icon={{ path: MAP_PIN_SVG, scale: 1.5, fillColor: "#EA4335", fillOpacity: 1, strokeColor: "#B31412", strokeWeight: 1.5, anchor: window.google ? new window.google.maps.Point(12, 33) : undefined }} />
            )}
            {userLocation && (
              <>
                <Marker position={userLocation} icon={{ path: window.google?.maps?.SymbolPath?.CIRCLE || 0, scale: 10, fillColor: "#10b981", fillOpacity: 1, strokeColor: "#064e3b", strokeWeight: 3 }} />
                <Circle 
                  center={userLocation} 
                  radius={circleRadius} 
                  options={{ fillColor: "#EA4335", fillOpacity: 0.08, strokeColor: "#EA4335", strokeOpacity: 0.4, strokeWeight: 2 }} 
                  onUnmount={(circle) => circle.setMap(null)}
                />
              </>
            )}
          </GoogleMap>
        )}
      </motion.div>

      {/* ── Radius Filter Control ─── */}
      <div className="fd-radius-filter">
        <span className="fd-radius-label">📏 Radius</span>
        <div className="fd-radius-options">
          {RADIUS_OPTIONS.map(opt => (
            <button
              key={opt.value}
              className={`fd-radius-btn ${circleRadius === opt.value ? 'active' : ''}`}
              onClick={() => setCircleRadius(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      </div>

      {/* ── Product Hero ───────────────────────────────────── */}
      <motion.div className="fd-detail-hero" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="fd-detail-img-wrap">
          <img src={product.image_path ? `http://localhost:5000/${product.image_path}` : "/no-image.png"} alt={product.product_name} onError={(e) => (e.target.src = "/no-image.png")} />
          {product.discount && parseFloat(product.discount) > 0 && <span className="fd-discount fd-discount-lg">-{product.discount}%</span>}
        </div>

        <div className="fd-detail-info">
          <span className={`fd-badge ${config.cssClass}`}>{config.icon} {config.label}</span>
          <h1 className="fd-detail-name">{product.product_name}</h1>
          <div className="fd-detail-price-row">
            <span className="fd-detail-price">₹ {product.product_price}</span>
            {product.discount && parseFloat(product.discount) > 0 && <span className="fd-detail-off">{product.discount}% OFF</span>}
          </div>

          {product.description && (
            <div className="fd-detail-desc"><h4>Description</h4><p>{product.description}</p></div>
          )}

          <div className="fd-detail-meta">
            {product.shop_name && <div className="fd-meta-card"><span className="fd-meta-label">🏪 Shop</span><span className="fd-meta-val">{product.shop_name}</span></div>}
            {product.company_name && <div className="fd-meta-card"><span className="fd-meta-label">🏭 Company</span><span className="fd-meta-val">{product.company_name}</span></div>}
            {product.distance != null && <div className="fd-meta-card"><span className="fd-meta-label">📍 Distance</span><span className="fd-meta-val">{product.distance} km</span></div>}
            {product.quantity && <div className="fd-meta-card"><span className="fd-meta-label">📊 Available</span><span className="fd-meta-val">{product.quantity} units</span></div>}
          </div>
        </div>
      </motion.div>

      {/* ── Reviews Section ────────────────────────────────── */}
      <motion.section className="fd-section" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="fd-detail-divider" />
        <h2 className="fd-section-title">⭐ Reviews ({reviewTotal})</h2>
        <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'16px'}}>
          <div style={{display:'flex',gap:'3px'}}>{[1,2,3,4,5].map(s=><span key={s} style={{fontSize:'22px',color:s<=Math.round(avgRating)?'#f59e0b':'#374151',cursor:'default'}}>★</span>)}</div>
          <span style={{color:'#94a3b8',fontSize:'14px'}}>{Number(avgRating).toFixed(1)} / 5</span>
        </div>

        {/* Review Form */}
        <div style={{display:'flex',gap:'8px',marginBottom:'20px',flexWrap:'wrap',alignItems:'center'}}>
          <div style={{display:'flex',gap:'2px'}}>
            {[1,2,3,4,5].map(s=>(
              <span key={s} onClick={()=>setNewRating(s)} style={{fontSize:'24px',color:s<=newRating?'#f59e0b':'#374151',cursor:'pointer',transition:'color 0.2s',userSelect:'none'}}>★</span>
            ))}
          </div>
          <input value={newReview} onChange={e=>setNewReview(e.target.value)} placeholder="Write a review..." style={{flex:1,minWidth:'200px',padding:'12px 14px',background:'rgba(255,255,255,.05)',border:'1px solid rgba(255,255,255,.08)',borderRadius:'12px',color:'#f1f5f9',fontSize:'14px',outline:'none',fontFamily:'Inter,sans-serif'}} />
          <button onClick={async()=>{
            const uid = userId || localStorage.getItem("user_id");
            if(!uid){alert("Please log out and log back in to submit a review.");return;}
            if(!product)return;
            const pid = product.item_id || product.product_ID;
            try{
              await axios.post('http://localhost:5000/api/reviews',{user_id:uid, product_type:product.type, product_id:pid, rating:newRating, review_text:newReview});
              setNewReview('');setNewRating(5);
              const rr=await axios.get(`http://localhost:5000/api/reviews/${product.type}/${pid}`);setReviews(rr.data||[]);
              const ar=await axios.get(`http://localhost:5000/api/reviews/avg/${product.type}/${pid}`);setAvgRating(parseFloat(ar.data.avg_rating)||0);setReviewTotal(ar.data.total||0);
            }catch(e){console.error("Review submit error:",e);alert("Failed to submit review. Try again.");}
          }} style={{padding:'12px 24px',background:'linear-gradient(135deg,#10b981,#06b6d4)',color:'#fff',border:'none',borderRadius:'12px',fontWeight:700,cursor:'pointer',fontSize:'14px',whiteSpace:'nowrap'}}>Submit</button>
        </div>

        {/* Review List */}
        {reviews.map(r=>(
          <div key={r.id} className="fd-review-card">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span className="fd-review-user">{r.first_name || 'User'}</span>
              <div style={{display:'flex',gap:'2px'}}>{[1,2,3,4,5].map(s=><span key={s} style={{fontSize:'14px',color:s<=r.rating?'#f59e0b':'#374151'}}>★</span>)}</div>
            </div>
            {r.review_text && <p className="fd-review-text">{r.review_text}</p>}
            <span className="fd-review-date">{new Date(r.created_at).toLocaleDateString()}</span>
          </div>
        ))}
        {reviews.length===0 && <p style={{color:'#64748b',fontSize:'14px'}}>No reviews yet. Be the first!</p>}
      </motion.section>

      {/* ── Similar Products ───────────────────────────────── */}
      {similarProducts.length > 0 && (
        <motion.section className="fd-section" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div className="fd-detail-divider" />
          <h2 className="fd-section-title">Similar Products Nearby</h2>
          <div className="fd-rec-scroll">
            {similarProducts.map((item, index) => {
              const ic = CATEGORY_CONFIG[item.type] || CATEGORY_CONFIG.product;
              return (
                <motion.div key={`${item.type}-${item.item_id || index}`} className="fd-rec-card" whileHover={{ y: -6, scale: 1.02 }} onClick={() => handleSimilarClick(item)}>
                  <div className="fd-rec-img-wrap">
                    <img src={item.image_path ? `http://localhost:5000/${item.image_path}` : "/no-image.png"} alt={item.product_name} onError={(e) => (e.target.src = "/no-image.png")} />
                  </div>
                  <div className="fd-rec-body">
                    <span className={`fd-badge ${ic.cssClass}`}>{ic.icon} {ic.label}</span>
                    <h4>{item.product_name}</h4>
                    <p className="fd-rec-price">₹ {item.product_price}</p>
                    {item.distance != null && <span className="fd-dist">📍 {item.distance} km</span>}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>
      )}
    </div>
  );
}

export default ProductDetail;
