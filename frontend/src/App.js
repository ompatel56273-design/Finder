import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastProvider } from "./components/Toast";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import Dashboard from "./pages/admin/Dashboard";
import ShopEntry from "./pages/admin/ShopEntry";
import ArchitectureItems from "./pages/admin/archhitecture";
import FoodItems from "./pages/admin/FoodItems";
import ToolsItems from "./pages/admin/tools";
import Upload from "./pages/admin/Upload";
import ProductItems from "./pages/admin/product";
import MedicalItems from "./pages/admin/medical";
import AgricultureItems from "./pages/admin/agriculture";
import ElectricItems from "./pages/admin/electric";
import AddressItems from "./pages/admin/addresss";
import Home from "./pages/user/Home";
import ProductDetail from "./pages/user/ProductDetail";
import Expenses from "./pages/user/Expenses";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {

  return (
    <ToastProvider>
    <Router>

      <Routes>

        {/* Always open login first */}
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Normal User Home */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        {/* Product Detail Page */}
        <Route
          path="/product/:token"
          element={
            <ProtectedRoute>
              <ProductDetail />
            </ProtectedRoute>
          }
        />

        {/* Expenses Page */}
        <Route
          path="/expenses"
          element={
            <ProtectedRoute>
              <Expenses />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute adminOnly={true}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/shop-entry"
          element={
            <ProtectedRoute adminOnly={true}>
              <ShopEntry />
            </ProtectedRoute>
          }
        />
        <Route path="/architecture-items" element={<ProtectedRoute adminOnly={true}><ArchitectureItems /></ProtectedRoute>} />
        <Route path="/tools-items" element={<ProtectedRoute adminOnly={true}><ToolsItems /></ProtectedRoute>} />
        <Route path="/electric-items" element={<ProtectedRoute adminOnly={true}><ElectricItems /></ProtectedRoute>} />
        <Route
          path="/food-items"
          element={
            <ProtectedRoute adminOnly={true}>
              <FoodItems />
            </ProtectedRoute>
          }
        />
        <Route path="/agriculture-items" element={<ProtectedRoute adminOnly={true}><AgricultureItems /></ProtectedRoute>} />
        <Route path="/medical-items" element={<ProtectedRoute adminOnly={true}><MedicalItems /></ProtectedRoute>} />
        <Route path="/product-items" element={<ProtectedRoute adminOnly={true}><ProductItems /></ProtectedRoute>} />
        <Route path="/admin/upload" element={<ProtectedRoute adminOnly={true}><Upload /></ProtectedRoute>} />
        <Route path="/address-items" element={<ProtectedRoute adminOnly={true}><AddressItems /></ProtectedRoute>} />
      </Routes>

    </Router>
    </ToastProvider>
  );
}

export default App;