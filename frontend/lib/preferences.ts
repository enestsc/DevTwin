import * as React from "react"

import { isLanguage, type Language } from "@/lib/i18n"

// Small localStorage-backed stores. The server renders the fallback value and
// the browser swaps in the saved one after hydration.
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function read(key: string) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

const memory: Record<string, string> = {}

function write(key: string, value: string) {
  memory[key] = value
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Storage can be blocked; the in-memory value still applies.
  }
  listeners.forEach((listener) => listener())
}

function currentLanguage(): Language {
  const saved = memory.language ?? read("language")
  if (isLanguage(saved)) return saved
  const browser = navigator.language.slice(0, 2).toLowerCase()
  return isLanguage(browser) ? browser : "en"
}

export function useLanguage() {
  const language = React.useSyncExternalStore(subscribe, currentLanguage, () => "en" as const)
  const setLanguage = React.useCallback((value: Language) => write("language", value), [])
  return [language, setLanguage] as const
}

// The initial class is set by the inline script in app/layout.tsx.
export function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark")
  write("theme", dark ? "dark" : "light")
}
