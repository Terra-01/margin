"use client";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { SourceSheet, type SheetState } from "./source-sheet";

export type SourceRef = { passageId: string; quote?: string };
type State = SheetState;
type Ctx = { open: (ref: SourceRef, list?: SourceRef[]) => void; compare: (a: SourceRef, b: SourceRef) => void };

const SourceCtx = createContext<Ctx | null>(null);

/** One source panel for the whole app: opening a citation never navigates away from where you are. */
export function SourceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(null);
  const open = useCallback((ref: SourceRef, list?: SourceRef[]) => {
    const l = list && list.some((r) => r.passageId === ref.passageId) ? list : [ref, ...(list ?? [])];
    setState({ mode: "page", list: l, index: l.findIndex((r) => r.passageId === ref.passageId) });
  }, []);
  const compare = useCallback((a: SourceRef, b: SourceRef) => setState({ mode: "compare", pair: [a, b] }), []);
  const value = useMemo(() => ({ open, compare }), [open, compare]);
  return (
    <SourceCtx.Provider value={value}>
      {children}
      <SourceSheet state={state} onIndex={(index) => setState((s) => (s && s.mode === "page" ? { ...s, index } : s))} onClose={() => setState(null)} />
    </SourceCtx.Provider>
  );
}

export function useSources() {
  const ctx = useContext(SourceCtx);
  if (!ctx) throw new Error("useSources must be used inside SourceProvider");
  return ctx;
}
