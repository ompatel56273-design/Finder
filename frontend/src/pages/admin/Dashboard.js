import AdminLayout from "../../components/AdminLayout";
import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import API from "../../services/api";
import StatsCard from "../../components/StatsCard";

import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

function Dashboard() {

  const [stats, setStats] = useState({
    totalShops: 0,
    totalFood: 0,
    totalArchitecture: 0,
    totalTools: 0,
    totalElectric: 0,
    totalAgriculture: 0,
    totalMedical:0,
    totalProduct:0
  });

  useEffect(() => {

    const fetchStats = async () => {
      try {
        const res = await API.get("/dashboard-stats");
        setStats(res.data);
      } catch (err) {
        console.log("Dashboard fetch error:", err);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);

  }, []);

  return (
    <AdminLayout>
      {(dark) => (
        <>
          {/* Page Header */}
          <div className="admin-page-header">
            <div>
              <h2 style={{ color: dark ? "white" : "#0f172a" }}>Dashboard Overview</h2>
              <p>Real-time insights into your Finder platform</p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="stats-grid">
            <StatsCard icon="🏪" value={stats.totalShops} label="Total Shops" accent="blue" />
            <StatsCard icon="🍕" value={stats.totalFood} label="Food Items" accent="pink" />
            <StatsCard icon="🏗️" value={stats.totalArchitecture} label="Architecture" accent="amber" />
            <StatsCard icon="🔧" value={stats.totalTools} label="Tools" accent="emerald" />
            <StatsCard icon="⚡" value={stats.totalElectric} label="Electric" accent="violet" />
            <StatsCard icon="🌾" value={stats.totalAgriculture} label="Agriculture" accent="teal" />
            <StatsCard icon="💊" value={stats.totalMedical} label="Medical" accent="red" />
            <StatsCard icon="📦" value={stats.totalProduct} label="Products" accent="cyan" />
          </div>

          {/* Chart */}
          <div className="chart-card">
            <h3>📊 Inventory Distribution</h3>
            <div style={{ maxWidth: "700px" }}>
              <Bar
                data={{
                  labels: ["Shops", "Food", "Architecture", "Tools", "Electric","Agriculture","Medical","Product"],
                  datasets: [
                    {
                      label: "Count",
                      data: [
                        stats.totalShops,
                        stats.totalFood,
                        stats.totalArchitecture,
                        stats.totalTools,
                        stats.totalElectric,
                        stats.totalAgriculture,
                        stats.totalMedical,
                        stats.totalProduct
                      ],
                      backgroundColor: [
                        "#3b82f6",
                        "#ec4899",
                        "#f59e0b",
                        "#10b981",
                        "#8b5cf6",
                        "#14b8a6",
                        "#ef4444",
                        "#06b6d4"
                      ],
                      borderRadius: 6,
                      borderSkipped: false,
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      backgroundColor: "#1e293b",
                      borderColor: "rgba(255,255,255,0.1)",
                      borderWidth: 1,
                      titleColor: "#f1f5f9",
                      bodyColor: "#94a3b8",
                      cornerRadius: 8,
                      padding: 12,
                    },
                  },
                  scales: {
                    x: {
                      grid: { display: false },
                      ticks: { color: "#64748b", font: { size: 11 } },
                    },
                    y: {
                      grid: { color: "rgba(255,255,255,0.04)" },
                      ticks: { color: "#64748b", font: { size: 11 } },
                    },
                  },
                }}
              />
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export default Dashboard;