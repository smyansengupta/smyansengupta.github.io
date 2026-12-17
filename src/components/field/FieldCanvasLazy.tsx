"use client";

import dynamic from "next/dynamic";
import type { FieldHandle } from "./FieldCanvas";

declare global {
  interface Window {
    __field?: FieldHandle;
  }
}

const FieldCanvas = dynamic(() => import("./FieldCanvas"), { ssr: false });

const onReady = (h: FieldHandle) => {
  if (process.env.NODE_ENV !== "production") window.__field = h;
};
const onWebGLFail = () => {};

/** Temporary full-viewport mount behind the page content (Task 4). */
export default function FieldBackground() {
  return (
    <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}>
      <FieldCanvas onReady={onReady} onWebGLFail={onWebGLFail} />
    </div>
  );
}
