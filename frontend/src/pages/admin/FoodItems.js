import { useEffect, useState } from "react";
import API from "../../services/api";
import AdminLayout from "../../components/AdminLayout";
import DataTable from "../../components/DataTable";
import FormModal from "../../components/FormModal";
import { useToast } from "../../components/Toast";
import { Plus } from "lucide-react";

function FoodItems() {

  const token = localStorage.getItem("token");
  const toast = useToast();

  const [foods, setFoods] = useState([]);
  const [shops, setShops] = useState([]);
  const [images, setImages] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const emptyForm = {
    food_ID: "",
    shop_ID: "",
    image_ID: "",
    add_ID: "",
    food_name: "",
    food_price: "",
    food_size: "",
    food_weight: "",
    food_calorie: "",
    food_quantity: "",
    food_companyname: "",
    food_description: "",
    food_discount: ""
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchFood();
    fetchShops();
    fetchImages();
    fetchAddresses();
  }, []);

  const fetchFood = async () => {
    try {
      const res = await API.get("/get-food", { headers: { authorization: token } });
      setFoods(res.data);
    } catch { toast.error("Failed to fetch food items"); }
  };
  const fetchShops = async () => {
    try {
      const res = await API.get("/get-shops", { headers: { authorization: token } });
      setShops(res.data);
    } catch {}
  };
  const fetchImages = async () => {
    try {
      const res = await API.get("/admin/images", { headers: { authorization: token } });
      setImages(res.data);
    } catch {}
  };
  const fetchAddresses = async () => {
    try {
      const res = await API.get("/get-address", { headers: { authorization: token } });
      setAddresses(res.data);
    } catch {}
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    try {
      if (isEdit) {
        await API.put(`/update-food/${form.food_ID}`, form, { headers: { authorization: token } });
        toast.success("Food item updated!");
      } else {
        await API.post("/add-food", form, { headers: { authorization: token } });
        toast.success("Food item added!");
      }
      fetchFood();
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
      await API.delete(`/delete-food/${item.food_ID}`, { headers: { authorization: token } });
      toast.success("Deleted successfully");
      fetchFood();
    } catch { toast.error("Delete failed"); }
  };

  const closeModal = () => {
    setForm(emptyForm);
    setIsEdit(false);
    setModalOpen(false);
  };

  const columns = [
    { key: "food_ID", label: "ID" },
    { key: "shop_ID", label: "Shop" },
    { key: "image_path", label: "Image", render: (val) => val ? <img src={`http://localhost:5000/${val}`} alt="" /> : "—" },
    { key: "add_ID", label: "Address" },
    { key: "food_name", label: "Name" },
    { key: "food_price", label: "Price", render: (val) => val ? `₹${val}` : "—" },
    { key: "food_quantity", label: "Qty" },
    { key: "food_companyname", label: "Company" },
    { key: "food_discount", label: "Discount" },
  ];

  return (
    <AdminLayout>
      {(dark) => (
        <>
          <div className="admin-page-header">
            <div>
              <h2 style={{ color: dark ? "white" : "#0f172a" }}>🍕 Food Items</h2>
              <p>Manage all food products in the system</p>
            </div>
            <button className="admin-btn admin-btn-primary" onClick={() => setModalOpen(true)}>
              <Plus size={16} /> Add Food
            </button>
          </div>

          <DataTable
            columns={columns}
            data={foods}
            onEdit={handleEdit}
            onDelete={handleDelete}
            searchKeys={["food_name", "food_companyname"]}
          />

          <FormModal
            open={modalOpen}
            onClose={closeModal}
            title="Food Item"
            onSubmit={handleSubmit}
            isEdit={isEdit}
          >
            <div className="form-group">
              <label>Shop</label>
              <select name="shop_ID" value={form.shop_ID} onChange={handleChange}>
                <option value="">Select Shop</option>
                {shops.map(s => <option key={s.shop_ID} value={s.shop_ID}>{s.shop_ID} - {s.shop_name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Image</label>
              <select name="image_ID" value={form.image_ID} onChange={handleChange}>
                <option value="">Select Image</option>
                {images.map(i => <option key={i.image_ID} value={i.image_ID}>{i.image_ID} - {i.image_name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Address</label>
              <select name="add_ID" value={form.add_ID} onChange={handleChange}>
                <option value="">Select Address</option>
                {addresses.map(a => <option key={a.add_ID} value={a.add_ID}>{a.add_ID} - {a.latitude}, {a.longitude}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Food ID</label>
              <input name="food_ID" placeholder="ID" value={form.food_ID} onChange={handleChange} disabled={isEdit} />
            </div>
            <div className="form-group">
              <label>Name</label>
              <input name="food_name" placeholder="Food name" value={form.food_name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Price</label>
              <input name="food_price" placeholder="Price" value={form.food_price} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Size</label>
              <input name="food_size" placeholder="Size" value={form.food_size} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Weight</label>
              <input name="food_weight" placeholder="Weight" value={form.food_weight} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Calorie</label>
              <input name="food_calorie" placeholder="Calorie" value={form.food_calorie} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input name="food_quantity" placeholder="Quantity" value={form.food_quantity} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Company</label>
              <input name="food_companyname" placeholder="Company" value={form.food_companyname} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Discount</label>
              <input name="food_discount" placeholder="Discount" value={form.food_discount} onChange={handleChange} />
            </div>
            <div className="form-group full-width">
              <label>Description</label>
              <textarea name="food_description" placeholder="Description" value={form.food_description} onChange={handleChange} />
            </div>
          </FormModal>
        </>
      )}
    </AdminLayout>
  );
}

export default FoodItems;