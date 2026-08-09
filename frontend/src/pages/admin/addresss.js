import { useEffect, useState } from "react";
import API from "../../services/api";
import AdminLayout from "../../components/AdminLayout";
import DataTable from "../../components/DataTable";
import FormModal from "../../components/FormModal";
import { useToast } from "../../components/Toast";
import { Plus } from "lucide-react";

function AddressItems() {
  const token = localStorage.getItem("token");
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const emptyForm = { add_ID: "", add_name: "", latitude: "", longitude: "" };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await API.get("/get-address", {
        headers: { authorization: token },
      });
      setItems(res.data);
    } catch {
      toast.error("Failed to fetch addresses");
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    try {
      if (isEdit) {
        await API.put(`/update-address/${form.add_ID}`, form, {
          headers: { authorization: token },
        });
        toast.success("Address updated!");
      } else {
        await API.post("/add-address", form, {
          headers: { authorization: token },
        });
        toast.success("Address added!");
      }
      fetchItems();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (item) => {
    setForm(item);
    setIsEdit(true);
    setModalOpen(true);
  };
  const handleDelete = async (item) => {
    try {
      await API.delete(`/delete-address/${item.add_ID}`, {
        headers: { authorization: token },
      });
      toast.success("Address deleted");
      fetchItems();
    } catch {
      toast.error("Delete failed");
    }
  };
  const closeModal = () => {
    setForm(emptyForm);
    setIsEdit(false);
    setModalOpen(false);
  };

  const columns = [
    { key: "add_ID", label: "ID" },
    { key: "add_name", label: "Name" },
    { key: "latitude", label: "Latitude" },
    { key: "longitude", label: "Longitude" },
  ];

  return (
    <AdminLayout>
      {(dark) => (
        <>
          <div className="admin-page-header">
            <div>
              <h2 style={{ color: dark ? "white" : "#0f172a" }}>
                📍 Address Management
              </h2>
              <p>Add and manage addresses in the system</p>
            </div>
            <button
              className="admin-btn admin-btn-primary"
              onClick={() => setModalOpen(true)}
            >
              <Plus size={16} /> Add Address
            </button>
          </div>

          <DataTable
            columns={columns}
            data={items}
            onEdit={handleEdit}
            onDelete={handleDelete}
            searchKeys={["add_name", "add_ID"]}
          />

          <FormModal
            open={modalOpen}
            onClose={closeModal}
            title="Address"
            onSubmit={handleSubmit}
            isEdit={isEdit}
          >
            <div className="form-group">
              <label>Address ID</label>
              <input
                name="add_ID"
                placeholder="Address ID"
                value={form.add_ID}
                onChange={handleChange}
                disabled={isEdit}
              />
            </div>
            <div className="form-group">
              <label>Address Name</label>
              <input
                name="add_name"
                placeholder="Address Name"
                value={form.add_name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Latitude</label>
              <input
                name="latitude"
                placeholder="Latitude"
                value={form.latitude}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Longitude</label>
              <input
                name="longitude"
                placeholder="Longitude"
                value={form.longitude}
                onChange={handleChange}
              />
            </div>
          </FormModal>
        </>
      )}
    </AdminLayout>
  );
}

export default AddressItems;
