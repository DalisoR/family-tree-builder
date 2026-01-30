import React from "react";
import { nanoid } from "nanoid";

const LS_KEY = "ftb_tree_v1";
const LS_KEY_HISTORY = "ftb_history_v1";
const MAX_HISTORY = 50;

function loadInitial() {
  const raw = localStorage.getItem(LS_KEY);
  if (!raw) {
    return {
      meta: { title: "My Family Tree", version: 1, createdAt: Date.now() },
      people: [],
      edges: [],
      positions: {},
    };
  }
  try { return JSON.parse(raw); } catch { return null; }
}

let state = loadInitial() || {
  meta: { title: "My Family Tree", version: 1, createdAt: Date.now() },
  people: [],
  edges: [],
  positions: {},
};

// History management
let history = [state];
let historyIndex = 0;

const listeners = new Set();
function setState(updater) {
  state = typeof updater === "function" ? updater(state) : updater;
  // Add to history when state changes
  history = history.slice(0, historyIndex + 1);
  history.push(state);
  if (history.length > MAX_HISTORY) {
    history.shift();
  } else {
    historyIndex = history.length - 1;
  }
  localStorage.setItem(LS_KEY, JSON.stringify(state));
  listeners.forEach((l) => l(state));
}

function undo() {
  if (historyIndex > 0) {
    historyIndex--;
    state = history[historyIndex];
    localStorage.setItem(LS_KEY, JSON.stringify(state));
    listeners.forEach((l) => l(state));
  }
}

function redo() {
  if (historyIndex < history.length - 1) {
    historyIndex++;
    state = history[historyIndex];
    localStorage.setItem(LS_KEY, JSON.stringify(state));
    listeners.forEach((l) => l(state));
  }
}

function canUndo() {
  return historyIndex > 0;
}

function canRedo() {
  return historyIndex < history.length - 1;
}

export function useTreeStore(selector = (s) => s) {
  const [snap, setSnap] = React.useState(() => selector(state));

  React.useEffect(() => {
    const cb = (s) => setSnap(selector(s));
    listeners.add(cb);
    return () => listeners.delete(cb);
  }, [selector]);

  const actions = {
    addPerson: (partial = {}) => {
      const id = `p_${nanoid(8)}`;
      const person = {
        id,
        name: partial.name || "New Person",
        photoKey: partial.photoKey || "",
        gender: partial.gender || "",
        birthYear: partial.birthYear || "",
        notes: partial.notes || "",
      };
      setState((s) => ({
        ...s,
        people: [...s.people, person],
        positions: { ...s.positions, [id]: { x: 100, y: 100 } },
      }));
      return id;
    },
    updatePerson: (id, patch) => {
      setState((s) => ({
        ...s,
        people: s.people.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
    },
    deletePerson: (id) => {
      setState((s) => ({
        ...s,
        people: s.people.filter((p) => p.id !== id),
        edges: s.edges.filter((e) => e.source !== id && e.target !== id),
        positions: Object.fromEntries(Object.entries(s.positions).filter(([k]) => k !== id)),
      }));
    },
    addEdge: ({ source, target, type }) => {
      const id = `e_${nanoid(8)}`;
      setState((s) => ({
        ...s,
        edges: [...s.edges, { id, source, target, type }],
      }));
    },
    deleteEdge: (edgeId) => {
      setState((s) => ({ ...s, edges: s.edges.filter((e) => e.id !== edgeId) }));
    },
    setPosition: (id, pos) => {
      setState((s) => ({ ...s, positions: { ...s.positions, [id]: pos } }));
    },
    exportTree: () => state,
    importTree: (tree) => setState(tree),
    newTree: () => setState({
      meta: { title: "My Family Tree", version: 1, createdAt: Date.now() },
      people: [],
      edges: [],
      positions: {},
    }),
    setTitle: (title) => setState((s) => ({ ...s, meta: { ...s.meta, title } })),
    undo,
    redo,
    canUndo,
    canRedo,
  };

  return [snap, actions];
}
