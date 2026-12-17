"use client";

import { useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import type { FieldHandle } from "./FieldCanvas";
import { getFieldHandle, setFieldFailed, setFieldHandle } from "./fieldStore";

declare global {
  interface Window {
    __field?: FieldHandle;
  }
}

const FieldCanvas = dynamic(() => import("./FieldCanvas"), { ssr: false });

const onWebGLFail = () => setFieldFailed(true);

/** Full-viewport field canvas fixed behind the page content. */
export default function FieldBackground() {
  const own = useRef<FieldHandle | null>(null);
  const onReady = useCallback((h: FieldHandle) => {
    own.current = h;
    if (process.env.NODE_ENV !== "production") window.__field = h;
    setFieldHandle(h);
  }, []);
  useEffect(
    () => () => {
      // Drop the handle only if it is still ours (a remount may already have replaced it).
      if (own.current && getFieldHandle() === own.current) setFieldHandle(null);
    },
    [],
  );
  return (
    <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}>
      <FieldCanvas onReady={onReady} onWebGLFail={onWebGLFail} />
    </div>
  );
}
