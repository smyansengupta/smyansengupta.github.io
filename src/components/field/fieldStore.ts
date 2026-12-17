"use client";

import { useSyncExternalStore } from "react";
import type { FieldHandle } from "./FieldCanvas";

/** Tiny external store so any client component can reach the live field scene. */
let current: FieldHandle | null = null;
const listeners = new Set<() => void>();

export function setFieldHandle(h: FieldHandle | null) {
  if (h === current) return;
  current = h;
  listeners.forEach((l) => l());
}

export function getFieldHandle(): FieldHandle | null {
  return current;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

const getServerSnapshot = () => null;

export function useFieldHandle(): FieldHandle | null {
  return useSyncExternalStore(subscribe, getFieldHandle, getServerSnapshot);
}

/** WebGL failure flag (no context, or forced with ?nogl): the page switches to its static DOM fallbacks. */
let failed = false;
const failListeners = new Set<() => void>();

export function setFieldFailed(on: boolean) {
  if (on === failed) return;
  failed = on;
  failListeners.forEach((l) => l());
}

export function getFieldFailed(): boolean {
  return failed;
}

function subscribeFailed(l: () => void) {
  failListeners.add(l);
  return () => {
    failListeners.delete(l);
  };
}

const getServerFailed = () => false;

export function useFieldFailed(): boolean {
  return useSyncExternalStore(subscribeFailed, getFieldFailed, getServerFailed);
}
