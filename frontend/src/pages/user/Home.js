import React, { useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./User.css";

const CATEGORY_CONFIG = {
  agriculture: { icon: "🌾", label: "Agriculture", cssClass: "cat-agriculture", nameKey: "agriculture_name", priceKey: "agriculture_price" },
  architecture: { icon: "🏗️", label: "Architecture", cssClass: "cat-architecture", nameKey: "architecture_name", priceKey: "architecture_price" },
  electric: { icon: "⚡", label: "Electric", cssClass: "cat-electric", nameKey: "ele_name", priceKey: "ele_price" },
  food: { icon: "🍕", label: "Food", cssClass: "cat-food", nameKey: "food_name", priceKey: "food_price" },
  medical: { icon: "💊", label: "Medical", cssClass: "cat-medical", nameKey: "med_name", priceKey: "med_price" },
  tools: { icon: "🔧", label: "Tools", cssClass: "cat-tools", nameKey: "tool_name", priceKey: "tool_price" },
  product: { icon: "📦", label: "Product", cssClass: "cat-product", nameKey: "product_name", priceKey: "product_price" },
};
const SEARCH_ENDPOINTS = [
  { url: "http://localhost:5000/search-product", type: "product" },
  { url: "http://localhost:5000/search-agriculture", type: "agriculture" },
  { url: "http://localhost:5000/search-architecture", type: "architecture" },
  { url: "http://localhost:5000/search-electric", type: "electric" },
  { url: "http://localhost:5000/search-food", type: "food" },
  { url: "http://localhost:5000/search-medical", type: "medical" },
  { url: "http://localhost:5000/search-tools", type: "tools" },
];
const CATEGORY_FILTERS = [
  { key: "all", label: "All", icon: "🏠" },
  { key: "product", label: "Products", icon: "📦" },
  { key: "food", label: "Food", icon: "🍕" },
  { key: "medical", label: "Medical", icon: "💊" },
  { key: "electric", label: "Electric", icon: "⚡" },
  { key: "tools", label: "Tools", icon: "🔧" },
  { key: "agriculture", label: "Agriculture", icon: "🌾" },
  { key: "architecture", label: "Architecture", icon: "🏗️" },
];
const TYPING_WORDS = ["products", "food", "medicine", "tools", "shops"];

/* ── Floating Bubbles Background ──────────────────────────────── */
function AnimatedBG() {
  return <div className="fd-animated-bg">{Array.from({ length: 15 }).map((_, i) => {
    const size = Math.random() * 40 + 10;
    return <span key={i} style={{ left: `${Math.random()*100}%`, animationDelay: `${Math.random()*20}s`, width: `${size}px`, height: `${size}px` }} />;
  })}</div>;
}

/* ── Canvas Particle Network ─────────────────────────────────── */
function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const pts = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2,
      r: Math.random() * 2
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(99,102,241,0.5)'; ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const dx = p.x - pts[j].x, dy = p.y - pts[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath(); ctx.strokeStyle = `rgba(99,102,241,${0.2 - dist / 600})`;
            ctx.lineWidth = 1; ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
          }
        }
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className="fd-particles-canvas" />;
}

/* ── AI Scan Modal (Level 100) ────────────────────────────────── */
function ScanModal({ open, onClose, onScan, scanning, scanResult, scanProgress, detectedLabel, confidence }) {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef();
  const handleFile = (f) => { if (!f) return; setPreview(URL.createObjectURL(f)); onScan(f); };
  const handleDrop = (e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); };
  useEffect(() => { if (!open) setPreview(null); }, [open]);
  if (!open) return null;

  return (
    <motion.div className="scan-overlay" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={onClose}>
      <motion.div className="scan-modal scan-modal-cinematic" initial={{ scale:.8, opacity:0 }} animate={{ scale:1, opacity:1 }} exit={{ scale:.8, opacity:0 }} transition={{ type:"spring", damping:20 }} onClick={e=>e.stopPropagation()}>
        <div className="scan-modal-header">
          <h2>🤖 AI Neural Scanner</h2>
          <button className="scan-close" onClick={onClose}>✕</button>
        </div>

        {!preview && !scanning && (
          <div className={`scan-dropzone scan-dropzone-cinematic ${dragOver?"drag-active":""}`}
            onDragOver={e=>{e.preventDefault();setDragOver(true)}} onDragLeave={()=>setDragOver(false)}
            onDrop={handleDrop} onClick={()=>fileRef.current?.click()}>
            <div className="scan-drop-icon-wrap"><span className="scan-drop-icon">📷</span><div className="scan-icon-ring"/></div>
            <p>Drag & drop an image or <strong>click to browse</strong></p>
            <span className="scan-drop-hint">Supports PNG, JPG, WEBP — up to 10MB</span>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={e=>handleFile(e.target.files[0])} />
          </div>
        )}

        {preview && (
          <div className="scan-preview-wrapper">
            <img src={preview} alt="Preview" className="scan-preview-img" />
            {scanning && (
              <div className="scan-hud-overlay">
                <div className="scan-crosshair" />
                <div className="scan-line-sweep" />
                <div className="scan-progress-ring">
                  <svg viewBox="0 0 100 100"><circle className="scan-ring-bg" cx="50" cy="50" r="42"/><circle className="scan-ring-fill" cx="50" cy="50" r="42" strokeDasharray="264" strokeDashoffset={264 - (264 * (scanProgress||0))/100}/></svg>
                  <span className="scan-pct">{scanProgress||0}%</span>
                </div>
                <p className="scan-status-text">Neural network analyzing...</p>
              </div>
            )}
          </div>
        )}

        {scanResult !== null && !scanning && (
          <div className="scan-results-panel">
            {detectedLabel && <div className="scan-detected"><span className="scan-det-icon">🎯</span><div><strong>Detected:</strong> {detectedLabel}</div>{confidence && <span className="scan-confidence">{confidence}% match</span>}</div>}
            <div className="scan-result-badge-wrap"><span className="scan-result-badge">✅ {scanResult} product{scanResult!==1?"s":""} found nearby</span></div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   HOME COMPONENT
   ══════════════════════════════════════════════════════════════════ */
function Home() {
  const [searchText, setSearchText] = useState("");
  const [allProducts, setAllProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [scanOpen, setScanOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [detectedLabel, setDetectedLabel] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [typingIdx, setTypingIdx] = useState(0);
  const [typingText, setTypingText] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [bestDeals, setBestDeals] = useState([]);
  const navigate = useNavigate();
  const firstName = localStorage.getItem("first_name") || "User";
  const userId = localStorage.getItem("user_id");

  // Typing animation
  useEffect(() => {
    const word = TYPING_WORDS[typingIdx]; let ci=0, del=false, t;
    const tick = () => {
      if(!del){setTypingText(word.substring(0,ci+1));ci++;if(ci===word.length){del=true;t=setTimeout(tick,1500);return;}}
      else{setTypingText(word.substring(0,ci));ci--;if(ci===0){setTypingIdx(p=>(p+1)%TYPING_WORDS.length);return;}}
      t=setTimeout(tick,del?60:100);
    };
    t=setTimeout(tick,200); return()=>clearTimeout(t);
  }, [typingIdx]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(p=>setLocation({lat:p.coords.latitude,lng:p.coords.longitude}),()=>setLoading(false));
  }, []);

  // Fetch notifications + best deals
  useEffect(() => {
    if (!userId) return;
    axios.get(`http://localhost:5000/api/notifications/unread-count/${userId}`).then(r => setUnreadCount(r.data.count || 0)).catch(() => {});
    axios.get("http://localhost:5000/api/deals/best").then(r => setBestDeals(r.data || [])).catch(() => {});
  }, [userId]);

  const loadNotifications = () => {
    if (!userId) return;
    axios.get(`http://localhost:5000/api/notifications/${userId}`).then(r => setNotifications(r.data || [])).catch(() => {});
    setShowNotifs(true);
  };

  const trackActivity = (action_type, product_type, product_id, search_query) => {
    if (!userId) return;
    axios.post("http://localhost:5000/api/activity/track", { user_id: userId, action_type, product_type, product_id, search_query }).catch(() => {});
  };

  const calcDist = useCallback((la1,lo1,la2,lo2) => {
    const R=6371,dLa=((la2-la1)*Math.PI)/180,dLo=((lo2-lo1)*Math.PI)/180;
    const a=Math.sin(dLa/2)**2+Math.cos((la1*Math.PI)/180)*Math.cos((la2*Math.PI)/180)*Math.sin(dLo/2)**2;
    return(R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))).toFixed(3);
  }, []);

  useEffect(() => {
    if(!location) return;
    (async()=>{
      setLoading(true);
      try{const r=await axios.get("http://localhost:5000/get-all-products");
        const w=(r.data||[]).filter(i=>i.latitude&&i.longitude).map(i=>({...i,distance:parseFloat(calcDist(location.lat,location.lng,parseFloat(i.latitude),parseFloat(i.longitude)))})).sort((a,b)=>a.distance-b.distance);
        setAllProducts(w);setProducts(w);setFilteredProducts(w);
      }catch(e){console.log(e);}setLoading(false);
    })();
  }, [location, calcDist]);

  const normalize = (item,type) => {const c=CATEGORY_CONFIG[type];return{...item,type,product_name:item[c.nameKey]||item.product_name,product_price:item[c.priceKey]||item.product_price};};

  const handleSearch = async () => {
    if(!searchText.trim()){setHasSearched(false);setProducts(allProducts);setFilteredProducts(allProducts);setActiveCategory("all");return;}
    trackActivity('search', null, null, searchText);
    setLoading(true); setHasSearched(true); setActiveCategory("all");
    try{
      const responses=await Promise.all(SEARCH_ENDPOINTS.map(ep=>axios.post(ep.url,{keyword:searchText}).catch(()=>({data:[]}))));
      const combined=responses.flatMap((r,i)=>(r.data||[]).map(item=>normalize(item,SEARCH_ENDPOINTS[i].type)));
      const w=combined.filter(i=>i.latitude&&i.longitude&&location).map(i=>({...i,distance:parseFloat(calcDist(location.lat,location.lng,parseFloat(i.latitude),parseFloat(i.longitude)))})).sort((a,b)=>a.distance-b.distance);
      // Mark cheapest as best deal
      if(w.length>1){const minP=Math.min(...w.map(x=>parseFloat(x.product_price)||Infinity));w.forEach(x=>{if(parseFloat(x.product_price)===minP)x.best_deal=true;});}
      setProducts(w);setFilteredProducts(w);
    }catch(e){console.log(e);}
    setLoading(false);
  };

  const handleKeyDown = e=>{if(e.key==="Enter")handleSearch();};

  // AI Scan (Level 100)
  const handleScanFile = async(file) => {
    setScanning(true);setScanResult(null);setScanProgress(0);setDetectedLabel("");setConfidence(0);
    const iv=setInterval(()=>setScanProgress(p=>Math.min(p+Math.random()*8,95)),200);
    const formData=new FormData();formData.append("image",file);
    try{
      const r=await axios.post("http://localhost:5000/scan-image",formData,{headers:{"Content-Type":"multipart/form-data"}});
      clearInterval(iv);setScanProgress(100);
      const prods=(r.data.products||[]).map(i=>({...i,distance:i.latitude&&i.longitude&&location?parseFloat(calcDist(location.lat,location.lng,parseFloat(i.latitude),parseFloat(i.longitude))):null}));
      setProducts(prods);setFilteredProducts(prods);setHasSearched(true);setActiveCategory("all");
      setScanResult(prods.length);
      if(r.data.detected_label) setDetectedLabel(r.data.detected_label);
      if(r.data.confidence) setConfidence(Math.round(r.data.confidence));
    }catch(e){console.log(e);clearInterval(iv);setScanProgress(0);}
    setScanning(false);
  };

  // Voice search
  const startVoice = () => {
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition; if(!SR)return;
    const rec=new SR();rec.lang="en-US";rec.start();
    rec.onresult=e=>{const txt=e.results[0][0].transcript;setSearchText(txt);setTimeout(()=>handleSearch(),500);};
  };

  const handleCategoryFilter = k => {
    setActiveCategory(k);
    setFilteredProducts(k==="all"?products:products.filter(i=>i.type===k));
  };

  useEffect(()=>{if(activeCategory==="all"&&!hasSearched)setFilteredProducts(allProducts);},[activeCategory,hasSearched,allProducts]);

  const handleProductClick = async item => {
    trackActivity('click', item.type, item.item_id || item.product_ID, null);
    sessionStorage.setItem("selectedProduct",JSON.stringify(item));
    sessionStorage.setItem("allProducts",JSON.stringify(allProducts));
    if(location)sessionStorage.setItem("userLocation",JSON.stringify(location));
    const raw=`${item.type}/${item.item_id||item.product_ID||0}`;
    navigate(`/product/${btoa(raw)}`);
  };

  const recommended = allProducts.slice(0,6);

  return (
    <div className="fd-app">
      <AnimatedBG />
      <ParticleCanvas />

      {/* NAV */}
      <motion.nav className="fd-nav fd-nav-hud" initial={{y:-40,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:.5}}>
        <div className="fd-nav-brand"><span className="fd-logo-glow">🔍</span><span className="fd-logo-text">FINDER AI</span></div>
        <div className="fd-nav-center">{location&&<div className="fd-location-pill"><span className="fd-loc-dot"/>📍 Live GPS</div>}</div>
        <div className="fd-nav-right">
          <button className="fd-notif-btn" onClick={loadNotifications}>🔔{unreadCount>0&&<span className="fd-notif-badge">{unreadCount}</span>}</button>
          <div className="fd-profile-wrap">
            <div className="fd-avatar" onClick={()=>setShowProfile(!showProfile)}>{firstName.charAt(0).toUpperCase()}</div>
            <AnimatePresence>{showProfile&&(
              <motion.div className="fd-profile-dropdown" initial={{opacity:0,y:-10,scale:.95}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:-10,scale:.95}}>
                <div className="fd-dd-name">👋 {firstName}</div>
                <div className="fd-dd-divider"/>
                <button className="fd-dd-item" onClick={()=>navigate("/home")}>🏠 Home</button>
                <button className="fd-dd-item" onClick={()=>navigate("/expenses")}>🧾 Expenses</button>
                <button className="fd-dd-item fd-dd-logout" onClick={()=>{localStorage.clear();window.location.href="/";}}>🚪 Logout</button>
              </motion.div>
            )}</AnimatePresence>
          </div>
        </div>
      </motion.nav>

      {/* HERO */}
      <motion.section className="fd-hero" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.8,delay:.2}}>
        <motion.h1 className="fd-hero-title" initial={{y:30}} animate={{y:0}} transition={{duration:.6,delay:.3}}>
          Find <span className="fd-gradient-text">Anything</span> Near You
        </motion.h1>
        <motion.p className="fd-hero-sub" initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:.5}}>
          AI-powered discovery for <span className="fd-typing-text">{typingText}<span className="fd-cursor">|</span></span>
        </motion.p>
      </motion.section>

      {/* SEARCH */}
      <motion.div className="fd-search-bar" initial={{y:30,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:.6}}>
        <div className="fd-search-input-wrap">
          <span className="fd-search-icon">🔍</span>
          <input id="search-input" type="text" placeholder="Ask AI to find anything..." value={searchText} onChange={e=>setSearchText(e.target.value)} onKeyDown={handleKeyDown}/>
          <button className="fd-voice-btn" onClick={startVoice} title="Voice search">🎤</button>
        </div>
        <button id="btn-search" className="fd-btn-search" onClick={handleSearch}>⚡ Search</button>
        <button className="fd-btn-scan" onClick={()=>setScanOpen(true)}>🤖 AI Scan</button>
      </motion.div>

      {/* CATEGORIES */}
      <motion.div className="fd-categories" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.7}}>
        {CATEGORY_FILTERS.map(c=>(<button key={c.key} className={`fd-cat-chip ${activeCategory===c.key?"active":""}`} onClick={()=>handleCategoryFilter(c.key)}><span className="fd-cat-icon">{c.icon}</span>{c.label}</button>))}
      </motion.div>

      {/* SCAN MODAL */}
      <AnimatePresence>
        {scanOpen&&<ScanModal open={scanOpen} onClose={()=>setScanOpen(false)} onScan={handleScanFile} scanning={scanning} scanResult={scanResult} scanProgress={scanProgress} detectedLabel={detectedLabel} confidence={confidence}/>}
      </AnimatePresence>

      {/* RECOMMENDED */}
      {!hasSearched&&!loading&&recommended.length>0&&(
        <motion.section className="fd-section" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.8}}>
          <h2 className="fd-section-title">🔥 Recommended For You</h2>
          <div className="fd-rec-scroll">
            {recommended.map((item,i)=>{const cfg=CATEGORY_CONFIG[item.type]||CATEGORY_CONFIG.product;return(
              <motion.div key={`rec-${item.item_id||i}`} className="fd-rec-card" whileHover={{y:-6,scale:1.02}} onClick={()=>handleProductClick(item)}>
                <div className="fd-rec-img-wrap"><img src={item.image_path?`http://localhost:5000/${item.image_path}`:"/no-image.png"} alt={item.product_name} onError={e=>(e.target.src="/no-image.png")}/></div>
                <div className="fd-rec-body"><span className={`fd-badge ${cfg.cssClass}`}>{cfg.icon} {cfg.label}</span><h4>{item.product_name}</h4><p className="fd-rec-price">₹ {item.product_price}</p></div>
              </motion.div>
            );})}
          </div>
        </motion.section>
      )}

      {/* NOTIFICATION PANEL */}
      <AnimatePresence>{showNotifs&&(
        <motion.div className="fd-notif-panel" initial={{opacity:0,x:300}} animate={{opacity:1,x:0}} exit={{opacity:0,x:300}}>
          <div className="fd-notif-header"><h3>🔔 Notifications</h3><button onClick={()=>setShowNotifs(false)}>✕</button></div>
          {notifications.length===0&&<p className="fd-notif-empty">No notifications yet</p>}
          {notifications.map(n=>(<div key={n.id} className={`fd-notif-item ${n.is_read?'':'fd-notif-unread'}`}><strong>{n.title}</strong><p>{n.message}</p><span className="fd-notif-time">{new Date(n.created_at).toLocaleDateString()}</span></div>))}
        </motion.div>
      )}</AnimatePresence>

      {/* BEST DEALS */}
      {!hasSearched&&!loading&&bestDeals.length>0&&(
        <motion.section className="fd-section" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.9}}>
          <h2 className="fd-section-title">🏷️ Best Deals</h2>
          <div className="fd-rec-scroll">
            {bestDeals.slice(0,8).map((item,i)=>{const cfg=CATEGORY_CONFIG[item.type]||CATEGORY_CONFIG.product;return(
              <motion.div key={`deal-${item.item_id||i}`} className="fd-rec-card" whileHover={{y:-6,scale:1.02}} onClick={()=>handleProductClick(item)}>
                <div className="fd-rec-img-wrap"><span className="fd-deal-badge">🔥 -{item.discount}%</span><img src={item.image_path?`http://localhost:5000/${item.image_path}`:"/no-image.png"} alt={item.product_name} onError={e=>(e.target.src="/no-image.png")}/></div>
                <div className="fd-rec-body"><span className={`fd-badge ${cfg.cssClass}`}>{cfg.icon} {cfg.label}</span><h4>{item.product_name}</h4><p className="fd-rec-price">₹ {item.product_price}</p></div>
              </motion.div>
            );})}
          </div>
        </motion.section>
      )}

      {/* LOADING */}
      {loading&&(<div className="fd-skeleton-grid">{[1,2,3,4,5,6,7,8].map(n=>(<div key={n} className="fd-skel-card"><div className="fd-skel-img"/><div className="fd-skel-body"><div className="fd-skel-line w60"/><div className="fd-skel-line w40"/><div className="fd-skel-line w30"/></div></div>))}</div>)}

      {/* PRODUCTS */}
      {!loading&&(
        <section className="fd-products-section">
          {filteredProducts.length>0&&<div className="fd-results-bar"><span>Found <strong>{filteredProducts.length}</strong> product{filteredProducts.length!==1&&"s"} nearby</span></div>}
          {filteredProducts.length===0&&hasSearched&&<div className="fd-empty"><div className="fd-empty-icon">🌍</div><h3>No results found</h3><p>Try a different keyword.</p></div>}
          {filteredProducts.length===0&&!hasSearched&&!loading&&<div className="fd-empty"><div className="fd-empty-icon">🔎</div><h3>No products nearby</h3><p>Try searching for something.</p></div>}

          <div className="fd-grid">
            {filteredProducts.map((item,index)=>{const cfg=CATEGORY_CONFIG[item.type]||CATEGORY_CONFIG.product;return(
              <motion.div key={`${item.type}-${item.item_id||index}`} className="fd-card" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:index*.03}} whileHover={{y:-8}} onClick={()=>handleProductClick(item)}>
                <div className="fd-card-img">
                  <img src={item.image_path?`http://localhost:5000/${item.image_path}`:"/no-image.png"} alt={item.product_name} onError={e=>(e.target.src="/no-image.png")} loading="lazy"/>
                  {item.discount&&parseFloat(item.discount)>0&&<span className="fd-discount">-{item.discount}%</span>}
                  {item.best_deal&&<span className="fd-best-deal">🏆 Best Deal</span>}
                  <div className="fd-card-actions"><button className="fd-action-btn" title="View">👁</button><button className="fd-action-btn" title="Navigate">🧭</button></div>
                </div>
                <div className="fd-card-body">
                  <span className={`fd-badge ${cfg.cssClass}`}>{cfg.icon} {cfg.label}</span>
                  <h3 className="fd-card-title">{item.product_name}</h3>
                  <p className="fd-card-price">₹ {item.product_price}</p>
                  <div className="fd-card-footer">
                    {item.shop_name&&<span className="fd-shop">🏪 {item.shop_name}</span>}
                    {item.distance!=null&&<span className="fd-dist">📍 {item.distance} km</span>}
                  </div>
                </div>
              </motion.div>
            );})}
          </div>
        </section>
      )}

      {/* MOBILE NAV */}
      <div className="fd-mobile-nav">
        <button className="fd-mob-btn active">🏠<span>Home</span></button>
        <button className="fd-mob-btn" onClick={()=>setScanOpen(true)}>🤖<span>Scan</span></button>
        <button className="fd-mob-btn" onClick={startVoice}>🎤<span>Voice</span></button>
        <button className="fd-mob-btn" onClick={()=>{localStorage.clear();window.location.href="/";}} >🚪<span>Logout</span></button>
      </div>
    </div>
  );
}

export default Home;