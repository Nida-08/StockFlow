
import { useEffect, useState } from "react";

const API = "http://localhost:8080/api";

function StorageLocations({ onBack }) {
  const [locations, setLocations] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);

  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isDark, setIsDark] = useState(
    document.documentElement.dataset.theme === "dark"
  );

  useEffect(() => {
    const updateTheme = () => {
      setIsDark(document.documentElement.dataset.theme === "dark");
    };

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    fetchLocations();

    return () => observer.disconnect();
  }, []);

  const colors = {
    page: isDark ? "#111827" : "#f9fafb",
    card: isDark ? "#1f2937" : "#ffffff",
    text: isDark ? "#f9fafb" : "#1f2937",
    muted: isDark ? "#d1d5db" : "#6b7280",
    border: isDark ? "#374151" : "#e5e7eb",
    input: isDark ? "#374151" : "#ffffff",
    inputText: isDark ? "#ffffff" : "#1f2937",
    secondary: isDark ? "#374151" : "#f3f4f6",
    row: isDark ? "#1f2937" : "#ffffff",
    hover: isDark ? "#273449" : "#f9fafb",
  };

  const styles = {
    page: {
      padding: "24px",
      background: colors.page,
      color: colors.text,
      minHeight: "100%",
    },
    heading: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "12px",
      marginBottom: "24px",
    },
    card: {
      background: colors.card,
      color: colors.text,
      padding: "22px",
      borderRadius: "12px",
      border: `1px solid ${colors.border}`,
      marginBottom: "24px",
    },
    input: {
      padding: "11px 12px",
      border: `1px solid ${colors.border}`,
      borderRadius: "7px",
      width: "100%",
      marginTop: "6px",
      marginBottom: "14px",
      fontSize: "14px",
      background: colors.input,
      color: colors.inputText,
      outline: "none",
    },
    button: {
      padding: "10px 16px",
      border: "none",
      borderRadius: "7px",
      cursor: "pointer",
      fontWeight: "600",
      marginRight: "8px",
      marginBottom: "6px",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      minWidth: "550px",
      background: colors.card,
      color: colors.text,
    },
    cell: {
      padding: "13px",
      textAlign: "left",
      borderBottom: `1px solid ${colors.border}`,
      color: colors.text,
    },
    label: {
      display: "block",
      fontWeight: "600",
      color: colors.text,
    },
  };

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("stockflowToken")}`,
  });

  const handleError = async (response) => {
    const message = await response.text();
    throw new Error(message || "Something went wrong.");
  };

  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/storage-locations`, {
        headers: getHeaders(),
      });

      if (!response.ok) await handleError(response);

      const data = await response.json();
      setLocations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !type.trim()) {
      setError("Please enter both location name and type.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const url = editingId
        ? `${API}/storage-locations/${editingId}`
        : `${API}/storage-locations`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          name: name.trim(),
          type: type.trim(),
        }),
      });

      if (!response.ok) await handleError(response);

      const wasEditing = Boolean(editingId);

      setName("");
      setType("");
      setEditingId(null);

      setSuccess(
        wasEditing
          ? "Storage location updated successfully."
          : "Storage location created successfully."
      );

      await fetchLocations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const viewInventory = async (location) => {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API}/storage-locations/${location.id}/inventory`,
        { headers: getHeaders() }
      );

      if (!response.ok) await handleError(response);

      const data = await response.json();

      setInventory(Array.isArray(data) ? data : []);
      setSelectedLocation(location);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (location) => {
    setEditingId(location.id);
    setName(location.name || "");
    setType(location.type || "");
    setError("");
    setSuccess("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName("");
    setType("");
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this location?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API}/storage-locations/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (!response.ok) await handleError(response);

      if (selectedLocation?.id === id) {
        setSelectedLocation(null);
        setInventory([]);
      }

      setSuccess("Storage location deleted successfully.");
      await fetchLocations();
    } catch (err) {
      setError(err.message);
    }
  };

  const primaryButton = {
    ...styles.button,
    background: "#2563eb",
    color: "#ffffff",
  };

  const secondaryButton = {
    ...styles.button,
    background: colors.secondary,
    color: colors.text,
    border: `1px solid ${colors.border}`,
  };

  const dangerButton = {
    ...styles.button,
    background: "#dc2626",
    color: "#ffffff",
  };

  return (
    <section style={styles.page}>
      <div style={styles.heading}>
        <div>
          <button style={secondaryButton} onClick={onBack}>
            ← Back
          </button>

          <h2 style={{ marginTop: "14px", marginBottom: "6px" }}>
            Storage Locations
          </h2>

          <p style={{ color: colors.muted, margin: 0 }}>
            Manage warehouses, shelves and other storage areas.
          </p>
        </div>

        <button
          style={primaryButton}
          onClick={() => {
            setSelectedLocation(null);
            setInventory([]);
            setName("");
            setType("");
            setEditingId(null);
          }}
        >
          + Add Location
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: "12px",
            borderRadius: "8px",
            marginBottom: "16px",
            background: isDark ? "#451a1a" : "#fee2e2",
            color: isDark ? "#fecaca" : "#991b1b",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          style={{
            padding: "12px",
            borderRadius: "8px",
            marginBottom: "16px",
            background: isDark ? "#123c2a" : "#dcfce7",
            color: isDark ? "#bbf7d0" : "#166534",
          }}
        >
          {success}
        </div>
      )}

      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>
          {editingId ? "Edit Storage Location" : "Add Storage Location"}
        </h3>

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>
            Location Name
          </label>

          <input
            style={styles.input}
            type="text"
            placeholder="Example: Main Warehouse"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label style={styles.label}>
            Location Type
          </label>

          <input
            style={styles.input}
            type="text"
            placeholder="Example: Warehouse, Shelf, Store"
            value={type}
            onChange={(e) => setType(e.target.value)}
          />

          <button
            type="submit"
            style={primaryButton}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Location"
                : "Add Location"}
          </button>

          {editingId && (
            <button
              type="button"
              style={secondaryButton}
              onClick={cancelEdit}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>All Storage Locations</h3>

        {loading ? (
          <p style={{ color: colors.muted }}>Loading locations...</p>
        ) : locations.length === 0 ? (
          <p style={{ color: colors.muted }}>
            No storage locations found. Add your first location above.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["ID", "Location Name", "Type", "Actions"].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        ...styles.cell,
                        background: colors.secondary,
                        fontWeight: "700",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {locations.map((location) => (
                  <tr key={location.id}>
                    <td style={styles.cell}>{location.id}</td>
                    <td style={styles.cell}>{location.name}</td>
                    <td style={styles.cell}>{location.type}</td>

                    <td style={styles.cell}>
                      <button
                        style={primaryButton}
                        onClick={() => viewInventory(location)}
                      >
                        View
                      </button>

                      <button
                        style={secondaryButton}
                        onClick={() => handleEdit(location)}
                      >
                        Edit
                      </button>

                      <button
                        style={dangerButton}
                        onClick={() => handleDelete(location.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedLocation && (
        <div style={styles.card}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <div>
              <h3 style={{ marginTop: 0 }}>
                Inventory at {selectedLocation.name}
              </h3>

              <p style={{ color: colors.muted }}>
                Location type: {selectedLocation.type}
              </p>
            </div>

            <button
              style={secondaryButton}
              onClick={() => {
                setSelectedLocation(null);
                setInventory([]);
              }}
            >
              Close
            </button>
          </div>

          {inventory.length === 0 ? (
            <p style={{ color: colors.muted }}>
              No inventory found at this location.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    {["Product", "Quantity"].map((heading) => (
                      <th
                        key={heading}
                        style={{
                          ...styles.cell,
                          background: colors.secondary,
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {inventory.map((item, index) => (
                    <tr key={item.id ?? item.productId ?? index}>
                      <td style={styles.cell}>
                        {item.productName ??
                          item.name ??
                          item.product?.name ??
                          `Product ${item.productId ?? ""}`}
                      </td>

                      <td style={styles.cell}>
                        {item.quantity ?? item.stockQuantity ?? 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default StorageLocations;
