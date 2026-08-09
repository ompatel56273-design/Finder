import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Store,
  List,
  Utensils,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Zap,
  Leaf,
  HeartPulse,
  Package,
  Link
} from "lucide-react";

function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Theme persistence
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("theme");
    return saved ? saved === "dark" : true;
  });

  useEffect(() => {
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  // ✅ Inject animation once
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes float {
        0% { transform: translateY(0px); }
        50% { transform: translateY(-3px); }
        100% { transform: translateY(0px); }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const [hovered, setHovered] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  const sidebarWidth = collapsed ? 80 : 260;

  const menuItemStyle = (path) => ({
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px",
    borderRadius: "8px",
    cursor: "pointer",
    background:
      location.pathname === path
        ? "linear-gradient(90deg, #3b82f6, #2563eb)"
        : hovered === path
        ? "rgba(255,255,255,0.08)"
        : "transparent",
    transition: "all 0.3s ease",
    transform: hovered === path ? "translateX(5px)" : "translateX(0px)"
  });

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: dark
          ? "linear-gradient(135deg, #0f172a, #1e293b)"
          : "linear-gradient(135deg, #e0f2fe, #f8fafc)",
        transition: "background 0.4s ease"
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: sidebarWidth,
          background: dark ? "#0b1a35" : "#1e293b",
          color: "white",
          padding: "25px 15px",
          transition: "width 0.3s ease"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: collapsed ? "center" : "space-between",
            alignItems: "center",
            marginBottom: "30px"
          }}
        >
          <h2 style={{ margin: 0 }}>
            {collapsed ? "F" : "Finder Admin"}
          </h2>

          {!collapsed && (
            <ChevronLeft
              size={20}
              style={{ cursor: "pointer" }}
              onClick={() => setCollapsed(true)}
            />
          )}
        </div>

        {collapsed && (
          <div style={{ textAlign: "center", marginBottom: "20px" }}>
            <ChevronRight
              size={20}
              style={{ cursor: "pointer" }}
              onClick={() => setCollapsed(false)}
            />
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {[
            { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
            { path: "/admin/upload", icon: Link, label: "Upload Image" },
            { path: "/address-items", icon: List, label: "Address Items" },
            { path: "/shop-entry", icon: Store, label: "Shop Entry" },
            { path: "/food-items", icon: Utensils, label: "Food Items" },
            { path: "/architecture-items", icon: List, label: "Architecture Items" },
            { path: "/tools-items", icon: List, label: "Tools Items" },
            { path: "/electric-items", icon: Zap, label: "Electric Items" },
            { path: "/agriculture-items", icon: Leaf, label: "Agriculture Items" },
            { path: "/medical-items", icon: HeartPulse, label: "Medical Items" },
            { path: "/product-items", icon: Package, label: "Product Items" }
          ].map(({ path, icon: Icon, label }) => (
            <div
              key={path}
              style={menuItemStyle(path)}
              onClick={() => navigate(path)}
              onMouseEnter={() => setHovered(path)}
              onMouseLeave={() => setHovered(null)}
            >
              <Icon size={20} />
              {!collapsed && <span>{label}</span>}
            </div>
          ))}

          <div
            style={{
              ...menuItemStyle("logout"),
              color: "#f87171",
              marginTop: "15px"
            }}
            onClick={logout}
            onMouseEnter={() => setHovered("logout")}
            onMouseLeave={() => setHovered(null)}
          >
            <LogOut size={20} />
            {!collapsed && <span>Logout</span>}
          </div>
        </div>
      </div>

      {/* Main */}
      <div
        style={{
          flex: 1,
          background: dark ? "#111827" : "#f8fafc",
          display: "flex",
          flexDirection: "column"
        }}
      >
        {/* Header */}
        <div
          style={{
            height: "60px",
            background: dark ? "#1f2937" : "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 30px",
            fontWeight: "bold",
            boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
          }}
        >
          <span>Admin Panel</span>

          {/* Premium Toggle */}
          <div
            onClick={() => setDark(!dark)}
            style={{
              width: "70px",
              height: "36px",
              borderRadius: "50px",
              background: dark
                ? "linear-gradient(135deg, #0f172a, #1e293b)"
                : "linear-gradient(135deg, #fde68a, #facc15)",
              display: "flex",
              alignItems: "center",
              padding: "4px",
              cursor: "pointer",
              transition: "all 0.4s ease",
              boxShadow: dark
                ? "0 0 20px rgba(59,130,246,0.5)"
                : "0 0 20px rgba(251,191,36,0.7)",
              animation: "float 3s ease-in-out infinite"
            }}
          >
            <div
              style={{
                height: "28px",
                width: "28px",
                borderRadius: "50%",
                background: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: dark
                  ? "translateX(0px)"
                  : "translateX(34px)",
                transition: "all 0.4s ease",
                boxShadow: "0 5px 15px rgba(0,0,0,0.3)"
              }}
            >
              {dark ? (
                <Moon size={16} color="#0f172a" />
              ) : (
                <Sun size={16} color="#f59e0b" />
              )}
            </div>
          </div>
        </div>

        {/* Page Animation */}
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            flex: 1,
            padding: "40px",
            overflowY: "auto"
          }}
        >
          {typeof children === "function" ? children(dark) : children}
        </motion.div>
      </div>
    </div>
  );
}

export default AdminLayout;