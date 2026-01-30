import React from "react";

/**
 * Custom hook for managing undo/redo history.
 * Maintains a stack of past and future states.
 */
export function useUndoRedo(initialState) {
  const MAX_HISTORY = 50;
  const [history, setHistory] = React.useState([initialState]);
  const [currentIndex, setCurrentIndex] = React.useState(0);

  const state = history[currentIndex];

  const setState = React.useCallback((newState) => {
    setHistory((prev) => {
      // Remove any "future" history when a new action is taken
      const newHistory = prev.slice(0, currentIndex + 1);
      newHistory.push(newState);
      // Keep only last MAX_HISTORY items
      if (newHistory.length > MAX_HISTORY) {
        newHistory.shift();
      }
      setCurrentIndex(newHistory.length - 1);
      return newHistory;
    });
  }, [currentIndex]);

  const undo = React.useCallback(() => {
    setCurrentIndex((idx) => Math.max(0, idx - 1));
  }, []);

  const redo = React.useCallback(() => {
    setCurrentIndex((idx) => Math.min(history.length - 1, idx + 1));
  }, [history.length]);

  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  return { state, setState, undo, redo, canUndo, canRedo };
}
