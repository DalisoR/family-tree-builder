import React from "react";
import ReactFlow, { Background, Controls } from "reactflow";
import "reactflow/dist/style.css";

import PersonNode from "./components/PersonNode";
import PersonEditor from "./components/PersonEditor";
import Toolbar from "./components/Toolbar";
import { useTreeStore } from "./store/useTreeStore";
import JSZip from "jszip";
import { loadImage, saveImage } from "./idb";

// Define nodeTypes outside component to prevent React Flow re-creation warnings
const nodeTypes = { person: PersonNode };

export default function App() {
  const [tree, actions] = useTreeStore((s) => s);
  const [selectedId, setSelectedId] = React.useState(null);
  const rfInstanceRef = React.useRef(null);

  // Keyboard shortcuts for undo/redo
  React.useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        if (actions.canUndo?.()) actions.undo?.();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        if (actions.canRedo?.()) actions.redo?.();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [actions]);

  function handleSearch(q) {
    if (!q) return;
    const ql = q.toLowerCase();
    const found = tree.people.find((p) => (p.name || "").toLowerCase().includes(ql));
    if (found) setSelectedId(found.id);
  }

  const peopleById = React.useMemo(() => {
    const m = new Map();
    tree.people.forEach((p) => m.set(p.id, p));
    return m;
  }, [tree.people]);

  const nodes = React.useMemo(() => {
    return tree.people.map((p) => {
      const pos = tree.positions[p.id] || { x: 100, y: 100 };
      return {
        id: p.id,
        type: "person",
        position: { x: Number(pos.x) || 100, y: Number(pos.y) || 100 },
        data: { person: p, onSelect: setSelectedId },
      };
    });
  }, [tree.people, tree.positions]);

  React.useEffect(() => {
    if (!selectedId || !rfInstanceRef.current) return;
    const inst = rfInstanceRef.current;
    // try to get node from instance, fall back to nodes array
    const node = (inst.getNode && inst.getNode(selectedId)) || nodes.find((n) => n.id === selectedId);
    const pos = node?.position;
    if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
      if (typeof inst.setCenter === "function") {
        try { inst.setCenter(pos, { duration: 300 }); } catch { inst.panTo?.(pos); }
      } else {
        inst.panTo?.(pos);
      }
    }
  }, [selectedId, nodes]);

  const edges = React.useMemo(() => {
    return tree.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.type === "spouse" ? "spouse" : "",
      animated: e.type === "spouse",
      style: { strokeWidth: e.type === "spouse" ? 2 : 1 },
    }));
  }, [tree.edges]);

  function onNodesChange(changes) {
    // Save drag positions
    changes.forEach((c) => {
      if (c.type === "position" && c.position && c.id) actions.setPosition(c.id, c.position);
    });
  }

  function onConnect(params) {
    // default to parent relationship when connecting nodes
    actions.addEdge({ source: params.source, target: params.target, type: "parent" });
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(actions.exportTree(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(tree.meta.title || "family-tree").replace(/\s+/g, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      alert("Invalid JSON file.");
      e.target.value = "";
      return;
    }

    const validationError = validateTree(data);
    if (validationError) {
      alert(`Import failed: ${validationError}`);
      e.target.value = "";
      return;
    }

    const proceed = window.confirm("Importing this file will replace your current tree. Continue?");
    if (!proceed) { e.target.value = ""; return; }

    actions.importTree(data);
    setSelectedId(null);
    e.target.value = "";
  }

  function validateTree(t) {
    if (!t || typeof t !== "object") return "Root must be an object";
    if (!t.meta || typeof t.meta !== "object") return "Missing or invalid meta";
    if (!Array.isArray(t.people)) return "Missing people array";
    if (!Array.isArray(t.edges)) return "Missing edges array";
    if (!t.positions || typeof t.positions !== "object") return "Missing positions object";

    // quick id checks
    const ids = new Set(t.people.map((p) => p.id));
    for (const p of t.people) {
      if (!p.id || typeof p.name !== "string") return "Each person must have an id and name";
    }
    for (const e of t.edges) {
      if (!e.id || !e.source || !e.target || !e.type) return "Each edge requires id, source, target, type";
      if (!ids.has(e.source) || !ids.has(e.target)) return "Edge references unknown person id";
    }

    return null;
  }

  function addPerson() {
    const id = actions.addPerson({ name: "New Person" });
    setSelectedId(id);
  }

  async function exportZIP() {
    const zip = new JSZip();
    // add tree JSON
    zip.file("tree.json", JSON.stringify(actions.exportTree(), null, 2));

    // add images
    const imgs = tree.people.map((p) => p.photoKey).filter(Boolean);
    for (const key of imgs) {
      try {
        const blob = await loadImage(key);
        if (blob) zip.file(`images/${key}`, blob);
      } catch {
        // skip missing images
      }
    }

    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(tree.meta.title || "family-tree").replace(/\s+/g, "-").toLowerCase()}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importZIP(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const zip = await JSZip.loadAsync(file);

    const treeFile = zip.file("tree.json");
    if (!treeFile) {
      alert("ZIP does not contain tree.json");
      e.target.value = "";
      return;
    }

    const text = await treeFile.async("text");
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      alert("Invalid tree.json inside ZIP");
      e.target.value = "";
      return;
    }

    const validationError = validateTree(data);
    if (validationError) {
      alert(`Import failed: ${validationError}`);
      e.target.value = "";
      return;
    }

    const proceed = window.confirm("Importing this ZIP will replace your current tree and import images. Continue?");
    if (!proceed) { e.target.value = ""; return; }

    // Restore images referenced by people.photoKey if present in zip
    const imageFiles = Object.keys(zip.files).filter((n) => n.startsWith("images/"));
    const imageSet = new Set(imageFiles.map((n) => n.replace(/^images\//, "")));

    for (const p of data.people) {
      if (p.photoKey && imageSet.has(p.photoKey)) {
        const f = zip.file(`images/${p.photoKey}`);
        if (f) {
          const blob = await f.async("blob");
          await saveImage(p.photoKey, blob);
        }
      } else {
        // clear missing photo references
        p.photoKey = "";
      }
    }

    actions.importTree(data);
    setSelectedId(null);
    e.target.value = "";
  }

  const selectedPerson = selectedId ? peopleById.get(selectedId) : null;

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Toolbar
        title={tree.meta.title}
        setTitle={actions.setTitle}
        onAdd={addPerson}
        onExport={exportJSON}
        onImport={importJSON}
        onExportZip={exportZIP}
        onImportZip={importZIP}
        onUndo={actions.undo}
        onRedo={actions.redo}
        canUndo={actions.canUndo?.()}
        canRedo={actions.canRedo?.()}
        onNew={() => { actions.newTree(); setSelectedId(null); }}
        onSearch={handleSearch}
      />

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onConnect={onConnect}
        onEdgeDoubleClick={(evt, edge) => actions.deleteEdge(edge.id)}
        onInit={(inst) => (rfInstanceRef.current = inst)}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>

      <PersonEditor
        person={selectedPerson}
        onClose={() => setSelectedId(null)}
        actions={actions}
      />
    </div>
  );
}
