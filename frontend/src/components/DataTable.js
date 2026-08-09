import { useState } from "react";
import { Pencil, Trash2, Search } from "lucide-react";

function DataTable({ columns, data, onEdit, onDelete, searchKeys = [] }) {
  const [filter, setFilter] = useState("");

  const filtered = filter.trim()
    ? data.filter((row) =>
        searchKeys.some((key) =>
          String(row[key] || "")
            .toLowerCase()
            .includes(filter.toLowerCase())
        )
      )
    : data;

  return (
    <div className="admin-table-wrapper">
      <div className="admin-table-toolbar">
        <div className="admin-search-bar">
          <Search size={14} className="search-icon-sm" />
          <input
            placeholder="Search..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <span style={{ color: "#64748b", fontSize: "13px" }}>
          {filtered.length} item{filtered.length !== 1 && "s"}
        </span>
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={columns.length + 1}>
                <div className="table-empty">
                  <span>📭</span>
                  No items found
                </div>
              </td>
            </tr>
          ) : (
            filtered.map((row, idx) => (
              <tr key={idx}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
                <td>
                  <div className="table-actions">
                    <button
                      className="admin-btn-icon edit"
                      onClick={() => onEdit(row)}
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="admin-btn-icon delete"
                      onClick={() => onDelete(row)}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
