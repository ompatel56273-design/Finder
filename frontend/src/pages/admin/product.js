import { useEffect, useState } from "react";
import API from "../../services/api";
import AdminLayout from "../../components/AdminLayout";
import DataTable from "../../components/DataTable";
import FormModal from "../../components/FormModal";
import { useToast } from "../../components/Toast";
import { Plus } from "lucide-react";

function ProductItems() {
  const token = localStorage.getItem("token");
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [shops, setShops] = useState([]);
  const [images, setImages] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const emptyForm = { product_ID: "", product_name: "", product_price: "", product_size: "", product_weight: "", product_color: "", product_quantity: "", product_companyname: "", product_description: "", product_discount: "", shop_ID: "", image_ID: "", add_ID: "" };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { fetchItems(); fetchShops(); fetchImages(); fetchAddresses(); }, []);
  const fetchItems = async () => { try { const res = await API.get("/get-products", { headers: { authorization: token } }); setItems(res.data); } catch { toast.error("Failed to fetch"); } };
  const fetchShops = async () => { try { const res = await API.get("/get-shops", { headers: { authorization: token } }); setShops(res.data); } catch {} };
  const fetchImages = async () => { try { const res = await API.get("/admin/images", { headers: { authorization: token } }); setImages(res.data); } catch {} };
  const fetchAddresses = async () => { try { const res = await API.get("/get-address", { headers: { authorization: token } }); setAddresses(res.data); } catch {} };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async () => {
    try {
      if (isEdit) { await API.put(`/update-product/${form.product_ID}`, form, { headers: { authorization: token } }); toast.success("Updated!"); }
      else { await API.post("/add-product", form, { headers: { authorization: token } }); toast.success("Added!"); }
      fetchItems(); closeModal();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
  };
  const handleEdit = (item) => { setForm(item); setIsEdit(true); setModalOpen(true); };
  const handleDelete = async (item) => { try { await API.delete(`/delete-product/${item.product_ID}`, { headers: { authorization: token } }); toast.success("Deleted"); fetchItems(); } catch { toast.error("Delete failed"); } };
  const closeModal = () => { setForm(emptyForm); setIsEdit(false); setModalOpen(false); };

  const columns = [
    { key: "product_ID", label: "ID" },
    { key: "shop_ID", label: "Shop" },
    { key: "add_ID", label: "Address" },
    { key: "image_path", label: "Image", render: (val) => val ? <img src={`http://localhost:5000/${val}`} alt="" /> : "—" },
    { key: "product_name", label: "Name" },
    { key: "product_price", label: "Price", render: (val) => val ? `₹${val}` : "—" },
    { key: "product_color", label: "Color" },
    { key: "product_quantity", label: "Qty" },
    { key: "product_companyname", label: "Company" },
    { key: "product_discount", label: "Discount" },
  ];

  return (
    <AdminLayout>
      {(dark) => (
        <>
          <div className="admin-page-header">
            <div><h2 style={{ color: dark ? "white" : "#0f172a" }}>📦 Product Items</h2><p>Manage general products</p></div>
            <button className="admin-btn admin-btn-primary" onClick={() => setModalOpen(true)}><Plus size={16} /> Add Product</button>
          </div>
          <DataTable columns={columns} data={items} onEdit={handleEdit} onDelete={handleDelete} searchKeys={["product_name", "product_companyname"]} />
          <FormModal open={modalOpen} onClose={closeModal} title="Product" onSubmit={handleSubmit} isEdit={isEdit}>
            <div className="form-group"><label>Shop</label><select name="shop_ID" value={form.shop_ID} onChange={handleChange}><option value="">Select Shop</option>{shops.map(s => <option key={s.shop_ID} value={s.shop_ID}>{s.shop_name}</option>)}</select></div>
            <div className="form-group"><label>Address</label><select name="add_ID" value={form.add_ID} onChange={handleChange}><option value="">Select Address</option>{addresses.map(a => <option key={a.add_ID} value={a.add_ID}>{a.add_ID}</option>)}</select></div>
            <div className="form-group"><label>Image</label><select name="image_ID" value={form.image_ID} onChange={handleChange}><option value="">Select Image</option>{images.map(i => <option key={i.image_ID} value={i.image_ID}>{i.image_name}</option>)}</select></div>
            <div className="form-group"><label>Product ID</label><input name="product_ID" placeholder="Product ID" value={form.product_ID} onChange={handleChange} disabled={isEdit} /></div>
            <div className="form-group"><label>Name</label><input name="product_name" placeholder="Product Name" value={form.product_name} onChange={handleChange} /></div>
            <div className="form-group"><label>Price</label><input name="product_price" placeholder="Price" value={form.product_price} onChange={handleChange} /></div>
            <div className="form-group"><label>Size</label><input name="product_size" placeholder="Size" value={form.product_size} onChange={handleChange} /></div>
            <div className="form-group"><label>Weight</label><input name="product_weight" placeholder="Weight" value={form.product_weight} onChange={handleChange} /></div>
            <div className="form-group"><label>Color</label><input name="product_color" placeholder="Color" value={form.product_color} onChange={handleChange} /></div>
            <div className="form-group"><label>Quantity</label><input name="product_quantity" placeholder="Quantity" value={form.product_quantity} onChange={handleChange} /></div>
            <div className="form-group"><label>Company</label><input name="product_companyname" placeholder="Company" value={form.product_companyname} onChange={handleChange} /></div>
            <div className="form-group"><label>Discount</label><input name="product_discount" placeholder="Discount" value={form.product_discount} onChange={handleChange} /></div>
            <div className="form-group full-width"><label>Description</label><textarea name="product_description" placeholder="Description" value={form.product_description} onChange={handleChange} /></div>
          </FormModal>
        </>
      )}
    </AdminLayout>
  );
}
export default ProductItems;