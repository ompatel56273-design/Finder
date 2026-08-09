import { useEffect, useState } from "react";
import API from "../../services/api";
import AdminLayout from "../../components/AdminLayout";
import DataTable from "../../components/DataTable";
import FormModal from "../../components/FormModal";
import { useToast } from "../../components/Toast";
import { Plus } from "lucide-react";

function ElectricItems() {
  const token = localStorage.getItem("token");
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [shops, setShops] = useState([]);
  const [images, setImages] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const emptyForm = { ele_ID: "", shop_ID: "", image_ID: "", add_ID: "", ele_name: "", ele_price: "", ele_size: "", ele_weight: "", ele_quantity: "", ele_companyname: "", ele_AC_DC: "", ele_description: "", ele_discount: "" };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { fetchItems(); fetchShops(); fetchImages(); fetchAddresses(); }, []);
  const fetchItems = async () => { try { const res = await API.get("/get-electric", { headers: { authorization: token } }); setItems(res.data); } catch { toast.error("Failed to fetch"); } };
  const fetchShops = async () => { try { const res = await API.get("/get-shops", { headers: { authorization: token } }); setShops(res.data); } catch {} };
  const fetchImages = async () => { try { const res = await API.get("/admin/images", { headers: { authorization: token } }); setImages(res.data); } catch {} };
  const fetchAddresses = async () => { try { const res = await API.get("/get-address", { headers: { authorization: token } }); setAddresses(res.data); } catch {} };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async () => {
    try {
      if (isEdit) { await API.put(`/update-electric/${form.ele_ID}`, form, { headers: { authorization: token } }); toast.success("Updated!"); }
      else { await API.post("/add-electric", form, { headers: { authorization: token } }); toast.success("Added!"); }
      fetchItems(); closeModal();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
  };
  const handleEdit = (item) => { setForm(item); setIsEdit(true); setModalOpen(true); };
  const handleDelete = async (item) => { try { await API.delete(`/delete-electric/${item.ele_ID}`, { headers: { authorization: token } }); toast.success("Deleted"); fetchItems(); } catch { toast.error("Delete failed"); } };
  const closeModal = () => { setForm(emptyForm); setIsEdit(false); setModalOpen(false); };

  const columns = [
    { key: "ele_ID", label: "ID" },
    { key: "shop_ID", label: "Shop" },
    { key: "image_path", label: "Image", render: (val) => val ? <img src={`http://localhost:5000/${val}`} alt="" /> : "—" },
    { key: "add_ID", label: "Address" },
    { key: "ele_name", label: "Name" },
    { key: "ele_price", label: "Price", render: (val) => val ? `₹${val}` : "—" },
    { key: "ele_quantity", label: "Qty" },
    { key: "ele_companyname", label: "Company" },
    { key: "ele_AC_DC", label: "AC/DC" },
    { key: "ele_discount", label: "Discount" },
  ];

  return (
    <AdminLayout>
      {(dark) => (
        <>
          <div className="admin-page-header">
            <div><h2 style={{ color: dark ? "white" : "#0f172a" }}>⚡ Electric Items</h2><p>Manage electrical products</p></div>
            <button className="admin-btn admin-btn-primary" onClick={() => setModalOpen(true)}><Plus size={16} /> Add Electric</button>
          </div>
          <DataTable columns={columns} data={items} onEdit={handleEdit} onDelete={handleDelete} searchKeys={["ele_name", "ele_companyname"]} />
          <FormModal open={modalOpen} onClose={closeModal} title="Electric Item" onSubmit={handleSubmit} isEdit={isEdit}>
            <div className="form-group"><label>Shop</label><select name="shop_ID" value={form.shop_ID} onChange={handleChange}><option value="">Select Shop</option>{shops.map(s => <option key={s.shop_ID} value={s.shop_ID}>{s.shop_ID} - {s.shop_name}</option>)}</select></div>
            <div className="form-group"><label>Image</label><select name="image_ID" value={form.image_ID} onChange={handleChange}><option value="">Select Image</option>{images.map(i => <option key={i.image_ID} value={i.image_ID}>{i.image_ID} - {i.image_name}</option>)}</select></div>
            <div className="form-group"><label>Address</label><select name="add_ID" value={form.add_ID} onChange={handleChange}><option value="">Select Address</option>{addresses.map(a => <option key={a.add_ID} value={a.add_ID}>{a.add_ID} - {a.latitude}, {a.longitude}</option>)}</select></div>
            <div className="form-group"><label>ID</label><input name="ele_ID" placeholder="ID" value={form.ele_ID} onChange={handleChange} disabled={isEdit} /></div>
            <div className="form-group"><label>Name</label><input name="ele_name" placeholder="Name" value={form.ele_name} onChange={handleChange} /></div>
            <div className="form-group"><label>Price</label><input name="ele_price" placeholder="Price" value={form.ele_price} onChange={handleChange} /></div>
            <div className="form-group"><label>Size</label><input name="ele_size" placeholder="Size" value={form.ele_size} onChange={handleChange} /></div>
            <div className="form-group"><label>Weight</label><input name="ele_weight" placeholder="Weight" value={form.ele_weight} onChange={handleChange} /></div>
            <div className="form-group"><label>Quantity</label><input name="ele_quantity" placeholder="Quantity" value={form.ele_quantity} onChange={handleChange} /></div>
            <div className="form-group"><label>Company</label><input name="ele_companyname" placeholder="Company" value={form.ele_companyname} onChange={handleChange} /></div>
            <div className="form-group"><label>AC/DC</label><input name="ele_AC_DC" placeholder="AC / DC" value={form.ele_AC_DC} onChange={handleChange} /></div>
            <div className="form-group"><label>Discount</label><input name="ele_discount" placeholder="Discount" value={form.ele_discount} onChange={handleChange} /></div>
            <div className="form-group full-width"><label>Description</label><textarea name="ele_description" placeholder="Description" value={form.ele_description} onChange={handleChange} /></div>
          </FormModal>
        </>
      )}
    </AdminLayout>
  );
}
export default ElectricItems;