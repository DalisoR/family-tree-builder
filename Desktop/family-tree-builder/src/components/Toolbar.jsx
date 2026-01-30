import React from "react";

export default function Toolbar({ title, setTitle, onAdd, onExport, onImport, onExportZip, onImportZip, onUndo, onRedo, canUndo, canRedo, onNew, onSearch }) {
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const btnStyle = { padding: "10px 14px", border: "1px solid #ddd", borderRadius: 10, cursor: "pointer", fontSize: 14, whiteSpace: "nowrap" };
  const disabledStyle = { ...btnStyle, opacity: 0.5, cursor: "not-allowed" };
  const labelStyle = { display: "inline-block" };

  return (
    <div style={{
      position: "absolute", left: 12, top: 12, right: 12, zIndex: 10,
      display: "flex", gap: 8, alignItems: isMobile ? "stretch" : "center", flexWrap: "wrap",
      background: "rgba(255,255,255,0.95)", border: "1px solid #ddd", borderRadius: 14, padding: 12,
      flexDirection: isMobile ? "column" : "row"
    }}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Tree title"
        style={{ flex: isMobile ? "1 1 100%" : "1 1 180px", padding: 10, borderRadius: 10, border: "1px solid #ddd", fontSize: 14 }}
      />
      <input
        placeholder="Search name…"
        onChange={(e) => onSearch(e.target.value)}
        style={{ flex: isMobile ? "1 1 100%" : "1 1 160px", padding: 10, borderRadius: 10, border: "1px solid #ddd", fontSize: 14 }}
      />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", flex: isMobile ? "1 1 100%" : "0 1 auto" }}>
        <button onClick={onUndo} disabled={!canUndo} style={canUndo ? btnStyle : disabledStyle} title="Undo (Ctrl+Z)">↶ Undo</button>
        <button onClick={onRedo} disabled={!canRedo} style={canRedo ? btnStyle : disabledStyle} title="Redo (Ctrl+Y)">↷ Redo</button>
        <button onClick={onAdd} style={btnStyle}>+ Person</button>
        <button onClick={onExport} style={btnStyle} title="Export as JSON">Export</button>
        <button onClick={onExportZip} style={btnStyle} title="Export as ZIP with photos">ZIP</button>
        <label style={labelStyle}>
          <input type="file" accept="application/json" style={{ display: "none" }} onChange={onImport} />
          <span style={{ ...btnStyle, display: "inline-block" }}>Import</span>
        </label>
        <label style={labelStyle}>
          <input type="file" accept=".zip,application/zip" style={{ display: "none" }} onChange={onImportZip} />
          <span style={{ ...btnStyle, display: "inline-block" }}>ZIP</span>
        </label>
        <button onClick={onNew} style={btnStyle}>New</button>
      </div>
    </div>
  );
}
