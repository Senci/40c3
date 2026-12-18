import { createContext, useContext, useMemo, type ReactNode } from "react";
import { de } from "./de";
import { en, type C40Messages } from "./en";

/** Built-in locales of the kit. */
export type C40Locale = "en" | "de";

/** The built-in dictionaries by locale. */
export const c40Messages: Readonly<Record<C40Locale, C40Messages>> = { en, de };

/** Every key optional, recursively; functions and arrays are replaced whole. */
export type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? T
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

const isPlain = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.getPrototypeOf(value) === Object.prototype;

/** `base` with `patch` laid over it (plain objects merge; everything else replaces). */
export function mergeMessages<T>(base: T, patch?: DeepPartial<T>): T {
  if (!patch) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    const prev = out[key];
    out[key] =
      isPlain(value) && isPlain(prev) ? mergeMessages(prev, value) : value;
  }
  return out as T;
}

type LocaleValue = { locale: C40Locale; messages: C40Messages };
const LocaleContext = createContext<LocaleValue>({
  locale: "en",
  messages: en,
});

export type LocaleProviderProps = {
  /** Built-in dictionary; omitted = the surrounding provider's locale (else `"en"`). */
  locale?: C40Locale;
  /** Single strings over the locale's dictionary (or over the surrounding provider). */
  messages?: DeepPartial<C40Messages>;
  children?: ReactNode;
};

/**
 * Sets the language of every kit component below it. Without a provider the kit is
 * English. Priority: component props (`label`, `alt`, `copy`) > `messages` > `locale`.
 */
export function LocaleProvider({
  locale,
  messages,
  children,
}: LocaleProviderProps) {
  const parent = useContext(LocaleContext);
  const value = useMemo<LocaleValue>(
    () => ({
      locale: locale ?? parent.locale,
      messages: mergeMessages<C40Messages>(
        locale ? c40Messages[locale] : parent.messages,
        messages,
      ),
    }),
    [locale, messages, parent],
  );
  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

/** The strings of one component group in the current locale, e.g. `useCopy("lightbox")`. */
export function useCopy<K extends keyof C40Messages>(key: K): C40Messages[K] {
  return useContext(LocaleContext).messages[key];
}

/** The current kit locale (`"en"` without a provider). */
export function useLocale(): C40Locale {
  return useContext(LocaleContext).locale;
}
