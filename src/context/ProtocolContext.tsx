"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

export interface UserNote {
  id: string;
  source: "common-issues" | "literature" | "community" | "reagents" | "manual";
  content: string;
  timestamp: number;
  inserted: boolean;
}

interface ProtocolContextValue {
  workingText: string;
  updateWorkingText: (text: string) => void;
  notes: UserNote[];
  addNote: (source: UserNote["source"], content: string) => void;
  removeNote: (id: string) => void;
  insertNote: (id: string) => void;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
}

const ProtocolContext = createContext<ProtocolContextValue | null>(null);

export function useProtocolContext() {
  const ctx = useContext(ProtocolContext);
  if (!ctx) throw new Error("useProtocolContext must be used within <ProtocolProvider>");
  return ctx;
}

interface ProtocolProviderProps {
  initialText: string;
  children: React.ReactNode;
}

export function ProtocolProvider({ initialText, children }: ProtocolProviderProps) {
  const [workingText, setWorkingText] = useState(initialText);
  const [notes, setNotes] = useState<UserNote[]>([]);
  const [panelOpen, setPanelOpen] = useState(false);

  // Re-initialize when a new protocol is analysed
  useEffect(() => {
    setWorkingText(initialText);
    setNotes([]);
  }, [initialText]);

  const updateWorkingText = useCallback((text: string) => {
    setWorkingText(text);
  }, []);

  const addNote = useCallback((source: UserNote["source"], content: string) => {
    const note: UserNote = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      source,
      content,
      timestamp: Date.now(),
      inserted: false,
    };
    setNotes((prev) => [...prev, note]);
    setPanelOpen(true);
  }, []);

  const removeNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const insertNote = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, inserted: true } : n))
    );
    setWorkingText((prev) => {
      const note = notes.find((n) => n.id === id);
      if (!note) return prev;
      const hasNotesSection = prev.includes("\n## Notes\n");
      if (hasNotesSection) {
        return prev + `\n- ${note.content}`;
      }
      return prev + `\n\n## Notes\n- ${note.content}`;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes]);

  return (
    <ProtocolContext.Provider
      value={{
        workingText,
        updateWorkingText,
        notes,
        addNote,
        removeNote,
        insertNote,
        panelOpen,
        setPanelOpen,
      }}
    >
      {children}
    </ProtocolContext.Provider>
  );
}
