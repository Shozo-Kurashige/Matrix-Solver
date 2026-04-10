import { useState, useEffect, useCallback } from "react";
import { type MatrixDataPoint } from "@shared/schema";

export interface LocalHistoryItem {
  id: string;
  currentIssues: string;
  futureState: string;
  result: MatrixDataPoint[];
  createdAt: string;
}

const STORAGE_KEY = "matrix-solver-history";
const MAX_HISTORY_ITEMS = 20;

export function useLocalHistory() {
  const [history, setHistory] = useState<LocalHistoryItem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse local history:", e);
        setHistory([]);
      }
    }
  }, []);

  const saveAnalysis = useCallback((item: Omit<LocalHistoryItem, "id" | "createdAt">) => {
    const newItem: LocalHistoryItem = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    setHistory((prev) => {
      const updated = [newItem, ...prev].slice(0, MAX_HISTORY_ITEMS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    return newItem;
  }, []);

  const deleteItem = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  }, []);

  return { history, saveAnalysis, deleteItem, clearHistory };
}
