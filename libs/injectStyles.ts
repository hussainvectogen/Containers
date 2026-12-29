"use client";

import React from "react";

declare const __CONTAINER_STYLES_CSS__: string | undefined;

export const STYLE_ELEMENT_ID = "hvg-containers-styles";

export const isReact19Plus = (() => {
  const version = typeof React.version === "string" ? React.version : "";
  const major = Number.parseInt(version.split(".")[0] || "0", 10);
  return Number.isFinite(major) && major >= 19;
})();

export function getContainerStylesText(): string {
  return typeof __CONTAINER_STYLES_CSS__ === "string"
    ? __CONTAINER_STYLES_CSS__
    : "";
}

export function ensureContainerStyles(): void {
  if (isReact19Plus) return;
  if (typeof document === "undefined") return;

  const cssText = getContainerStylesText();
  if (!cssText) return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const head = document.head || document.documentElement;
  if (!head) return;

  const style = document.createElement("style");
  style.id = STYLE_ELEMENT_ID;
  style.setAttribute("data-package", "@hussainvectogen/containers");
  style.textContent = cssText;

  const firstStylesheet = head.querySelector('style, link[rel="stylesheet"]');
  if (firstStylesheet) {
    head.insertBefore(style, firstStylesheet);
  } else {
    head.appendChild(style);
  }
}

if (!isReact19Plus && typeof document !== "undefined") {
  ensureContainerStyles();
}
