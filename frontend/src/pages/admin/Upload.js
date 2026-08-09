import { useEffect, useState, useRef } from "react";
import API from "../../services/api";
import AdminLayout from "../../components/AdminLayout";
import { useToast } from "../../components/Toast";
import { Pencil, Trash2, Plus } from "lucide-react";

function Upload() {
  const token = localStorage.getItem("token");
  const config = { headers: { Authorization: token } };
  const toast = useToast();

  const [imageID, setImageID] = useState("");
  const [imageName, setImageName] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [images, setImages] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const fetchImages = async () => {
    try {
      const res = await API.get("/admin/images", config);
      setImages(res.data);
    } catch { toast.error("Failed to fetch images"); }
  };

  useEffect(() => { fetchImages(); }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };
  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await API.put(`/admin/update-image/${imageID}`, { image_name: imageName }, config);
        toast.success("Image updated!");
      } else {
        const formData = new FormData();
        formData.append("image_ID", imageID);
        formData.append("image_name", imageName);
        formData.append("image", imageFile);
        await API.post("/admin/upload-image", formData, config);
        toast.success("Image uploaded!");
      }
      clearForm();
      fetchImages();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/admin/delete-image/${id}`, config);
      toast.success("Image deleted");
      fetchImages();
    } catch { toast.error("Delete failed"); }
  };

  const handleEdit = (img) => {
    setImageID(img.image_ID);
    setImageName(img.image_name);
    setIsEditing(true);
  };

  const clearForm = () => {
    setImageID("");
    setImageName("");
    setImageFile(null);
    setPreview(null);
    setIsEditing(false);
  };

  return (
    <AdminLayout>
      {(dark) => (
        <>
          <div className="admin-page-header">
            <div>
              <h2 style={{ color: dark ? "white" : "#0f172a" }}>🖼️ Image Management</h2>
              <p>Upload and manage product images</p>
            </div>
          </div>

          {/* Upload Form */}
          <div className="chart-card" style={{ marginBottom: "24px" }}>
            <h3>📤 {isEditing ? "Edit Image" : "Upload New Image"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Image ID</label>
                  <input type="text" placeholder="Image ID" value={imageID} onChange={(e) => setImageID(e.target.value)} disabled={isEditing} required />
                </div>
                <div className="form-group">
                  <label>Image Name</label>
                  <input type="text" placeholder="Image Name" value={imageName} onChange={(e) => setImageName(e.target.value)} required />
                </div>

                {!isEditing && (
                  <div className="form-group full-width">
                    <label>Image File</label>
                    <div
                      className={`upload-zone ${dragOver ? "drag-over" : ""}`}
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onClick={() => document.getElementById("file-input").click()}
                    >
                      <div className="upload-icon">📁</div>
                      <p><strong>Click to browse</strong> or drag and drop</p>
                      <p>PNG, JPG, WEBP up to 5MB</p>
                    </div>
                    <input id="file-input" type="file" hidden onChange={handleFileSelect} accept="image/*" />
                    {preview && (
                      <div style={{ marginTop: "12px" }}>
                        <img src={preview} alt="Preview" style={{ width: "120px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.1)" }} />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                <button type="submit" className="admin-btn admin-btn-primary">
                  {isEditing ? "Update" : "Upload"}
                </button>
                <button type="button" className="admin-btn admin-btn-secondary" onClick={clearForm}>
                  Clear
                </button>
              </div>
            </form>
          </div>

          {/* Image Grid */}
          <div className="admin-page-header">
            <div>
              <h2 style={{ color: dark ? "white" : "#0f172a", fontSize: "20px" }}>Uploaded Images</h2>
              <p>{images.length} image{images.length !== 1 && "s"} total</p>
            </div>
          </div>

          <div className="image-grid">
            {images.map((img) => (
              <div key={img.image_ID} className="image-grid-item">
                <img src={`http://localhost:5000/${img.image_path}`} alt={img.image_name} />
                <div className="img-info">
                  <p>{img.image_name}</p>
                  <p className="img-id">ID: {img.image_ID}</p>
                </div>
                <div className="img-actions">
                  <button className="admin-btn-icon edit" onClick={() => handleEdit(img)}>
                    <Pencil size={12} />
                  </button>
                  <button className="admin-btn-icon delete" onClick={() => handleDelete(img.image_ID)}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export default Upload;