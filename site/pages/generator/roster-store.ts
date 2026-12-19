// The roster: ten save slots for citizens, kept in localStorage on this device
// only. Each slot holds the same encoded spec a share link carries (`?c=`), so
// a slot decodes through the same `sanitizeSpec` path and old saves keep loading
// when CitizenSpec grows. Storage that is missing, blocked, corrupt or full never
// breaks the page: reads fall back to empty slots, failed writes report `false`
// and the roster keeps working in memory for this visit.
import type { CitizenSpec } from "../../../src";
import { decodeSpec, encodeSpec } from "./spec-url";

export const ROSTER_KEY = "c40-roster-v1";
export const ROSTER_OPEN_KEY = "c40-roster-open";
export const ROSTER_SIZE = 10;
/** Columns of the slot grid (2 rows x 5). */
export const ROSTER_COLS = 5;

/** One slot: the encoded spec (stable for equality checks) and its decoded citizen. */
export type RosterSlot = { code: string; spec: CitizenSpec } | null;
export type Roster = readonly RosterSlot[];

export const emptyRoster = (): RosterSlot[] =>
  Array.from({ length: ROSTER_SIZE }, () => null);

/** The canonical code of a citizen; equal codes mean the same citizen. */
export const rosterCode = (spec: CitizenSpec) => encodeSpec(spec);

/**
 * Stored JSON to ten slots. Anything that isn't a decodable spec string becomes
 * an empty slot; a broken or foreign value yields an empty roster.
 */
export function parseRoster(raw: string | null): RosterSlot[] {
  const slots = emptyRoster();
  if (!raw) return slots;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return slots;
  }
  if (!Array.isArray(parsed)) return slots;
  for (let i = 0; i < ROSTER_SIZE; i++) {
    const v: unknown = parsed[i];
    if (typeof v !== "string") continue;
    const spec = decodeSpec(v);
    // re-encode: the code of a sanitised spec is what the editor will hold
    if (spec) slots[i] = { code: rosterCode(spec), spec };
  }
  return slots;
}

export const serializeRoster = (slots: Roster): string =>
  JSON.stringify(
    Array.from({ length: ROSTER_SIZE }, (_, i) => slots[i]?.code ?? null),
  );

/** Slot index holding this citizen, or -1. */
export const slotOf = (slots: Roster, code: string) =>
  slots.findIndex((s) => s?.code === code);
export const firstEmpty = (slots: Roster) => slots.findIndex((s) => !s);
export const filledCount = (slots: Roster) => slots.filter(Boolean).length;

/** What the next tap on a filled slot does: load (no mode), replace or delete. */
export type RosterMode = "replace" | "delete" | null;
/** A tap on a slot: empty slots always save; filled ones follow the mode. */
export const tapAction = (mode: RosterMode, slot: RosterSlot) =>
  !slot ? "save" : (mode ?? "load");

// ----------------------------------------------------------------- store
// useSyncExternalStore source. `memory` mirrors the last raw value, so the
// roster still works for this visit when localStorage throws (private mode,
// blocked storage, quota).

let memory: string | null = null;
/** Set once storage refused a read or write: memory is the truth from then on. */
let inMemory = false;
let cached: { raw: string | null; slots: Roster } | null = null;
const listeners = new Set<() => void>();

function readRaw(): string | null {
  if (inMemory) return memory;
  try {
    return localStorage.getItem(ROSTER_KEY);
  } catch {
    inMemory = true;
    return memory;
  }
}

export function getRoster(): Roster {
  const raw = readRaw();
  if (!cached || cached.raw !== raw) cached = { raw, slots: parseRoster(raw) };
  return cached.slots;
}

const emit = () => listeners.forEach((fn) => fn());

/** Saves the whole roster; `false` when storage refused (still kept in memory). */
export function setRoster(slots: Roster): boolean {
  const raw = serializeRoster(slots);
  memory = raw;
  let ok = true;
  try {
    localStorage.setItem(ROSTER_KEY, raw);
  } catch {
    ok = false;
    inMemory = true;
  }
  emit();
  return ok;
}

/** Puts `spec` (or nothing) into slot `i`. */
export function setSlot(i: number, spec: CitizenSpec | null): boolean {
  const next = [...getRoster()];
  next[i] = spec ? { code: rosterCode(spec), spec } : null;
  return setRoster(next);
}

export function subscribeRoster(fn: () => void) {
  listeners.add(fn);
  // another tab saved: `key` is null when that tab cleared all storage
  const onStorage = (e: StorageEvent) => {
    if (e.key === ROSTER_KEY || e.key === null) {
      memory = e.newValue;
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function readRosterOpen(): boolean {
  try {
    return localStorage.getItem(ROSTER_OPEN_KEY) === "1";
  } catch {
    return false;
  }
}
export function writeRosterOpen(open: boolean) {
  try {
    localStorage.setItem(ROSTER_OPEN_KEY, open ? "1" : "0");
  } catch {
    // remembered for this visit only
  }
}
