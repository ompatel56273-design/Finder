import { useState, useEffect } from "react";
import API from "../../services/api";
import AdminLayout from "../../components/AdminLayout";
import DataTable from "../../components/DataTable";
import FormModal from "../../components/FormModal";
import { useToast } from "../../components/Toast";
import { Plus } from "lucide-react";

function ShopEntry() {
  const token = localStorage.getItem("token");
  const toast = useToast();

  const [shops, setShops] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const emptyForm = { shop_ID: "", shop_name: "", shop_ownername: "", shop_phonenumber: "", shop_address: "" };
  const [form, setForm] = useState(emptyForm);

  const fetchShops = async () => {
    try {
      const res = await API.get("/get-shops", { headers: { authorization: token } });
      setShops(res.data);
    } catch { toast.error("Failed to fetch shops"); }
  };

  useEffect(() => { fetchShops(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    try {
      if (isEdit) {
        await API.put(`/update-shop/${form.shop_ID}`, form, { headers: { authorization: token } });
        toast.success("Shop updated!");
      } else {
        await API.post("/add-shop", form, { headers: { authorization: token } });
        toast.success("Shop added!");
      }
      fetchShops();
      closeModal();
    } catch { toast.error("Operation failed"); }
  };

  const handleEdit = (item) => { setForm(item); setIsEdit(true); setModalOpen(true); };
  const handleDelete = async (item) => {
    try {
      await API.delete(`/delete-shop/${item.shop_ID}`, { headers: { authorization: token } });
      toast.success("Shop deleted");
      fetchShops();
    } catch { toast.error("Delete failed"); }
  };
  const closeModal = () => { setForm(emptyForm); setIsEdit(false); setModalOpen(false); };

  const columns = [
    { key: "shop_ID", label: "ID" },
    { key: "shop_name", label: "Name" },
    { key: "shop_ownername", label: "Owner" },
    { key: "shop_phonenumber", label: "Phone" },
    { key: "shop_address", label: "Address" },
  ];

  return (
    <AdminLayout>
      {(dark) => (
        <>
          <div className="admin-page-header">
            <div>
              <h2 style={{ color: dark ? "white" : "#0f172a" }}>🏪 Shop Management</h2>
              <p>Add and manage shops in the system</p>
            </div>
            <button className="admin-btn admin-btn-primary" onClick={() => setModalOpen(true)}>
              <Plus size={16} /> Add Shop
            </button>
          </div>

          <DataTable
            columns={columns}
            data={shops}
            onEdit={handleEdit}
            onDelete={handleDelete}
            searchKeys={["shop_name", "shop_ownername", "shop_address"]}
          />

          <FormModal open={modalOpen} onClose={closeModal} title="Shop" onSubmit={handleSubmit} isEdit={isEdit}>
            <div className="form-group">
              <label>Shop ID</label>
              <input name="shop_ID" placeholder="Shop ID" value={form.shop_ID} onChange={handleChange} disabled={isEdit} />
            </div>
            <div className="form-group">
              <label>Shop Name</label>
              <input name="shop_name" placeholder="Shop Name" value={form.shop_name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Owner Name</label>
              <input name="shop_ownername" placeholder="Owner Name" value={form.shop_ownername} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input name="shop_phonenumber" placeholder="Phone Number" value={form.shop_phonenumber} onChange={handleChange} />
            </div>
            <div className="form-group full-width">
              <label>Address</label>
              <input name="shop_address" placeholder="Address" value={form.shop_address} onChange={handleChange} />
            </div>
          </FormModal>
        </>
      )}
    </AdminLayout>
  );
}

export default ShopEntry;