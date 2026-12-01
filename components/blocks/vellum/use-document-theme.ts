"use client"

import * as React from "react"

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}

const getSnapshot = () =>
  document.documentElement.classList.contains("dark") ? "dark" : "light"

const getServerSnapshot = () => "light" as const

/**
 * Follows the page's `.dark` class on `<html>` (the shadcn / next-themes
 * convention), so diagrams re-theme without depending on a theme library.
 */
export function useDocumentTheme(): "light" | "dark" {
  return React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  ) as "light" | "dark"
}
