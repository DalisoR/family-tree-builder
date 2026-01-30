import React from "react";
import { saveImage, deleteImage } from "../db/idb";

export default function PersonEditor({ person, onClose, actions }) {
  const [name, setName] = React.useState(person?.name || "");
  const [birthYear, setBirthYear] = React.useState(person?.birthYear || "");
  const [notes, setNotes] = React.useState(person?.notes || "");

  React.useEffect(() => {
    if (!person) return;
    setName(person.name || "");
    setBirthYear(person.birthYear || "");
    setNotes(person.notes || "");
  }, [person]);

  if (!person) return null;

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const btnStyle = { padding: "10px 12px", border: "1px solid #ddd", borderRadius: 10, cursor: "pointer", fontSize: 14, flex: isMobile ? "1 1 auto" : "0 1 auto" };

  async function onPickPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const key = `img_${person.id}`;
    await saveImage(key, file);
    actions.updatePerson(person.id, { photoKey: key });
  }

  async function onRemovePhoto() {
    if (!person.photoKey) return;
    const ok = window.confirm("Remove photo for this person?");
    if (!ok) return;
    await deleteImage(person.photoKey);
    actions.updatePerson(person.id, { photoKey: "" });
  }

  function save() {
    actions.updatePerson(person.id, { name: name.trim() || "Unnamed", birthYear, notes });
  }

  return (
    <div style={{
      position: isMobile ? "fixed" : "absolute",
      left: isMobile ? 0 : 12,
      right: isMobile ? 0 : 12,
      top: isMobile ? 0 : 12,
      bottom: isMobile ? 0 : "auto",
      width: isMobile ? "100%" : 320,
      maxWidth: "92vw",
      background: "white",
      border: isMobile ? "none" : "1px solid #ddd",
      borderRadius: isMobile ? 0 : 16,
      padding: 16,
      boxShadow: isMobile ? "0 -2px 20px rgba(0,0,0,0.2)" : "0 10px 30px rgba(0,0,0,0.12)",
      zIndex: 10,
      overflowY: isMobile ? "auto" : "visible",
      display: "flex",
      flexDirection: "column"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <div style={{ fontWeight: 800, fontSize: 16 }}>Edit Person</div>
        <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer" }}>✕</button>
      </div>

      <label style={{ display: "block", marginTop: 10, fontSize: 12, color: "#555", fontWeight: 600 }}>Name</label>
      <input value={name} onChange={(e) => setName(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ddd", fontSize: 14, boxSizing: "border-box" }} />

      <label style={{ display: "block", marginTop: 10, fontSize: 12, color: "#555", fontWeight: 600 }}>Birth year (optional)</label>
      <input value={birthYear} onChange={(e) => setBirthYear(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ddd", fontSize: 14, boxSizing: "border-box" }} />

      <label style={{ display: "block", marginTop: 10, fontSize: 12, color: "#555", fontWeight: 600 }}>Notes (optional)</label>
      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ddd", fontSize: 14, boxSizing: "border-box", fontFamily: "inherit" }} />

      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        <label style={{ display: "inline-block", flex: isMobile ? "1 1 auto" : "0 1 auto" }}>
          <input type="file" accept="image/*" onChange={onPickPhoto} style={{ display: "none" }} />
          <span style={{ ...btnStyle, display: "inline-block" }}>Photo</span>
        </label>
        <button onClick={onRemovePhoto} style={btnStyle}>Remove</button>
        <button onClick={save} style={{ ...btnStyle, fontWeight: 600, backgroundColor: "#f0f0f0" }}>Save</button>
      </div>

      <hr style={{ margin: "12px 0", border: "none", borderTop: "1px solid #eee" }} />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", flex: isMobile ? "1 1 auto" : "0 1 auto" }}>
        <button onClick={() => actions.addEdge({ source: person.id, target: actions.addPerson({ name: "Child of " + person.name }), type: "parent" })} style={{ ...btnStyle, fontSize: 13 }}>
          + Child
        </button>
        <button onClick={() => actions.addEdge({ source: actions.addPerson({ name: "Parent of " + person.name }), target: person.id, type: "parent" })} style={{ ...btnStyle, fontSize: 13 }}>
          + Parent
        </button>
        <button onClick={() => actions.addEdge({ source: person.id, target: actions.addPerson({ name: "Spouse of " + person.name }), type: "spouse" })} style={{ ...btnStyle, fontSize: 13 }}>
          + Spouse
        </button>
      </div>

      <div style={{ marginTop: 12 }}>
        <button
          onClick={() => {
            const ok = window.confirm("Delete this person and all connections? This cannot be undone.");
            if (ok) actions.deletePerson(person.id);
          }}
          style={{ width: "100%", padding: 12, borderRadius: 12, border: "1px solid #f0c", color: "#c00", backgroundColor: "#fef", cursor: "pointer", fontWeight: 600, fontSize: 14 }}
        >
          Delete Person
        </button>
      </div>
    </div>
  );
}
