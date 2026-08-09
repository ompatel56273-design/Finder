import { useEffect, useState } from "react";
import API from "../../services/api";
import AdminLayout from "../../components/AdminLayout";
import DataTable from "../../components/DataTable";
import FormModal from "../../components/FormModal";
import { useToast } from "../../components/Toast";
import { Plus } from "lucide-react";

function MedicalItems() {
  const token = localStorage.getItem("token");
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [shops, setShops] = useState([]);
  const [images, setImages] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const emptyForm = { med_ID: "", shop_ID: "", image_ID: "", add_ID: "", med_name: "", med_price: "", med_size: "", med_quantity: "", med_companyname: "", med_warning_sign: "", med_description: "", med_discount: "" };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { fetchItems(); fetchShops(); fetchImages(); fetchAddresses(); }, []);
  const fetchItems = async () => { try { const res = await API.get("/get-medical", { headers: { authorization: token } }); setItems(res.data); } catch { toast.error("Failed to fetch"); } };
  const fetchShops = async () => { try { const res = await API.get("/get-shops", { headers: { authorization: token } }); setShops(res.data); } catch {} };
  const fetchImages = async () => { try { const res = await API.get("/admin/images", { headers: { authorization: token } }); setImages(res.data); } catch {} };
  const fetchAddresses = async () => { try { const res = await API.get("/get-address", { headers: { authorization: token } }); setAddresses(res.data); } catch {} };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async () => {
    try {
      if (isEdit) { await API.put(`/update-medical/${form.med_ID}`, form, { headers: { authorization: token } }); toast.success("Updated!"); }
      else { await API.post("/add-medical", form, { headers: { authorization: token } }); toast.success("Added!"); }
      fetchItems(); closeModal();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
  };
  const handleEdit = (item) => { setForm(item); setIsEdit(true); setModalOpen(true); };
  const handleDelete = async (item) => { try { await API.delete(`/delete-medical/${item.med_ID}`, { headers: { authorization: token } }); toast.success("Deleted"); fetchItems(); } catch { toast.error("Delete failed"); } };
  const closeModal = () => { setForm(emptyForm); setIsEdit(false); setModalOpen(false); };

  const columns = [
    { key: "med_ID", label: "ID" },
    { key: "shop_ID", label: "Shop" },
    { key: "image_path", label: "Image", render: (val) => val ? <img src={`http://localhost:5000/${val}`} alt="" /> : "—" },
    { key: "add_ID", label: "Address" },
    { key: "med_name", label: "Name" },
    { key: "med_price", label: "Price", render: (val) => val ? `₹${val}` : "—" },
    { key: "med_quantity", label: "Qty" },
    { key: "med_companyname", label: "Company" },
    { key: "med_warning_sign", label: "Warning" },
    { key: "med_discount", label: "Discount" },
  ];

  return (
    <AdminLayout>
      {(dark) => (
        <>
          <div className="admin-page-header">
            <div><h2 style={{ color: dark ? "white" : "#0f172a" }}>💊 Medical Items</h2><p>Manage medical products</p></div>
            <button className="admin-btn admin-btn-primary" onClick={() => setModalOpen(true)}><Plus size={16} /> Add Medical</button>
          </div>
          <DataTable columns={columns} data={items} onEdit={handleEdit} onDelete={handleDelete} searchKeys={["med_name", "med_companyname"]} />
          <FormModal open={modalOpen} onClose={closeModal} title="Medical Item" onSubmit={handleSubmit} isEdit={isEdit}>
            <div className="form-group"><label>Shop</label><select name="shop_ID" value={form.shop_ID} onChange={handleChange}><option value="">Select Shop</option>{shops.map(s => <option key={s.shop_ID} value={s.shop_ID}>{s.shop_ID} - {s.shop_name}</option>)}</select></div>
            <div className="form-group"><label>Image</label><select name="image_ID" value={form.image_ID} onChange={handleChange}><option value="">Select Image</option>{images.map(i => <option key={i.image_ID} value={i.image_ID}>{i.image_ID} - {i.image_name}</option>)}</select></div>
            <div className="form-group"><label>Address</label><select name="add_ID" value={form.add_ID} onChange={handleChange}><option value="">Select Address</option>{addresses.map(a => <option key={a.add_ID} value={a.add_ID}>{a.add_ID} - {a.latitude}, {a.longitude}</option>)}</select></div>
            <div className="form-group"><label>ID</label><input name="med_ID" placeholder="ID" value={form.med_ID} onChange={handleChange} disabled={isEdit} /></div>
            <div className="form-group"><label>Name</label><input name="med_name" placeholder="Name" value={form.med_name} onChange={handleChange} /></div>
            <div className="form-group"><label>Price</label><input name="med_price" placeholder="Price" value={form.med_price} onChange={handleChange} /></div>
            <div className="form-group"><label>Size</label><input name="med_size" placeholder="Size" value={form.med_size} onChange={handleChange} /></div>
            <div className="form-group"><label>Quantity</label><input name="med_quantity" placeholder="Quantity" value={form.med_quantity} onChange={handleChange} /></div>
            <div className="form-group"><label>Company</label><input name="med_companyname" placeholder="Company" value={form.med_companyname} onChange={handleChange} /></div>
            <div className="form-group"><label>Warning Sign</label><input name="med_warning_sign" placeholder="Warning Sign" value={form.med_warning_sign} onChange={handleChange} /></div>
            <div className="form-group"><label>Discount</label><input name="med_discount" placeholder="Discount" value={form.med_discount} onChange={handleChange} /></div>
            <div className="form-group full-width"><label>Description</label><textarea name="med_description" placeholder="Description" value={form.med_description} onChange={handleChange} /></div>
          </FormModal>
        </>
      )}
    </AdminLayout>
  );
}
export default MedicalItems;