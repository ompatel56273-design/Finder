import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import "./User.css";

function Expenses() {
  const navigate = useNavigate();
  const firstName = localStorage.getItem("first_name") || "User";
  const userId = localStorage.getItem("user_id");
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [form, setForm] = useState({ product_name: "", category: "General", price: "", quantity: 1 });

  useEffect(() => {
    if (!userId) return;
    axios.get(`http://localhost:5000/api/expenses/${userId}`).then(r => setExpenses(r.data || [])).catch(() => {});
    axios.get(`http://localhost:5000/api/expenses/summary/${userId}`).then(r => setSummary(r.data || [])).catch(() => {});
  }, [userId]);

  const addExpense = async () => {
    if (!form.product_name || !form.price) return;
    try {
      await axios.post("http://localhost:5000/api/expenses", { user_id: userId, items: [{ ...form, bill_date: new Date().toISOString().split("T")[0] }] });
      setForm({ product_name: "", category: "General", price: "", quantity: 1 });
      const r = await axios.get(`http://localhost:5000/api/expenses/${userId}`);
      setExpenses(r.data || []);
      const s = await axios.get(`http://localhost:5000/api/expenses/summary/${userId}`);
      setSummary(s.data || []);
    } catch (e) { console.log(e); }
  };

  const totalSpent = expenses.reduce((s, e) => s + (parseFloat(e.price) * (e.quantity || 1)), 0);
  const categories = [...new Set(summary.map(s => s.category))];

  return (
    <div className="fd-app fd-detail-page">
      <motion.nav className="fd-nav fd-nav-hud" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="fd-nav-brand" onClick={() => navigate("/home")} style={{ cursor: "pointer" }}>
          <span className="fd-logo-glow">🔍</span><span className="fd-logo-text">FINDER AI</span>
        </div>
        <div className="fd-nav-right">
          <button className="fd-back-btn" onClick={() => navigate("/home")}>← Back</button>
          <div className="fd-avatar">{firstName.charAt(0).toUpperCase()}</div>
        </div>
      </motion.nav>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="fd-hero-title" style={{ fontSize: '32px', marginBottom: '8px' }}>🧾 Expense Tracker</h1>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '28px' }}>Track your spending intelligently</p>

        {/* Stats */}
        <div className="fd-detail-meta" style={{ marginBottom: '28px' }}>
          <div className="fd-meta-card"><span className="fd-meta-label">💰 Total Spent</span><span className="fd-meta-val" style={{ fontSize: '22px' }}>₹ {totalSpent.toFixed(2)}</span></div>
          <div className="fd-meta-card"><span className="fd-meta-label">📊 Transactions</span><span className="fd-meta-val">{expenses.length}</span></div>
          <div className="fd-meta-card"><span className="fd-meta-label">📁 Categories</span><span className="fd-meta-val">{categories.length}</span></div>
          <div className="fd-meta-card"><span className="fd-meta-label">📅 This Month</span><span className="fd-meta-val">₹ {summary.filter(s => s.month === new Date().toISOString().slice(0, 7)).reduce((t, s) => t + parseFloat(s.total), 0).toFixed(2)}</span></div>
        </div>

        {/* Add Expense Form */}
        <div style={{ padding: '20px', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: '16px', marginBottom: '28px' }}>
          <h3 style={{ color: '#f1f5f9', marginBottom: '14px', fontFamily: 'Outfit', fontSize: '18px' }}>➕ Add Expense</h3>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input value={form.product_name} onChange={e => setForm({ ...form, product_name: e.target.value })} placeholder="Item name" style={{ flex: 1, minWidth: '150px', padding: '12px', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', borderRadius: '10px', color: '#f1f5f9', fontSize: '14px', outline: 'none' }} />
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ padding: '12px', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', borderRadius: '10px', color: '#f1f5f9', fontSize: '14px' }}>
              {["General", "Food", "Medical", "Tools", "Electric", "Agriculture"].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="₹ Price" type="number" style={{ width: '100px', padding: '12px', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', borderRadius: '10px', color: '#f1f5f9', fontSize: '14px', outline: 'none' }} />
            <input value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} placeholder="Qty" type="number" min="1" style={{ width: '70px', padding: '12px', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', borderRadius: '10px', color: '#f1f5f9', fontSize: '14px', outline: 'none' }} />
            <button onClick={addExpense} style={{ padding: '12px 24px', background: 'linear-gradient(135deg,#10b981,#06b6d4)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>Add</button>
          </div>
        </div>

        {/* Category Breakdown */}
        {categories.length > 0 && (
          <div style={{ marginBottom: '28px' }}>
            <h3 style={{ color: '#f1f5f9', marginBottom: '14px', fontFamily: 'Outfit', fontSize: '18px' }}>📊 Category Breakdown</h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {categories.map(cat => {
                const catTotal = summary.filter(s => s.category === cat).reduce((t, s) => t + parseFloat(s.total), 0);
                const pct = totalSpent > 0 ? ((catTotal / totalSpent) * 100).toFixed(0) : 0;
                return (
                  <div key={cat} className="fd-meta-card" style={{ flex: '1 1 140px' }}>
                    <span className="fd-meta-label">{cat}</span>
                    <span className="fd-meta-val">₹ {catTotal.toFixed(0)}</span>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,.08)', borderRadius: '3px', marginTop: '6px' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg,#10b981,#06b6d4)', borderRadius: '3px', transition: 'width 1s' }} />
                    </div>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent Expenses */}
        <h3 style={{ color: '#f1f5f9', marginBottom: '14px', fontFamily: 'Outfit', fontSize: '18px' }}>🕐 Recent Expenses</h3>
        {expenses.length === 0 && <p style={{ color: '#64748b' }}>No expenses tracked yet.</p>}
        {expenses.slice(0, 20).map((e, i) => (
          <motion.div key={e.id || i} className="fd-review-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ color: '#f1f5f9', fontSize: '14px' }}>{e.product_name}</strong>
                <span className="fd-badge" style={{ marginLeft: '8px', fontSize: '9px' }}>{e.category}</span>
              </div>
              <span style={{ color: '#10b981', fontWeight: 800, fontSize: '16px' }}>₹ {parseFloat(e.price).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
              <span style={{ color: '#64748b', fontSize: '11px' }}>Qty: {e.quantity}</span>
              <span style={{ color: '#64748b', fontSize: '11px' }}>{new Date(e.bill_date).toLocaleDateString()}</span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export default Expenses;
