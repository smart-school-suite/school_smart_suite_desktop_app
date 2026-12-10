/**
 * Widths for modals (react-bootstrap `size`) and drawers (`drawer-panel--<size>`
 * in styles/global.css). Pass these instead of bare strings.
 */

// Bootstrap styles sm (300px), lg (800px) and xl (1140px); md is its default 500px.
export const MODAL_SIZE = Object.freeze({
  SM: "sm",
  MD: "md",
  LG: "lg",
  XL: "xl",
});

export const DEFAULT_MODAL_SIZE = MODAL_SIZE.MD;

// sm 360px, md 500px, lg 800px, xl 1140px.
export const DRAWER_SIZE = Object.freeze({
  SM: "sm",
  MD: "md",
  LG: "lg",
  XL: "xl",
});

export const DRAWER_SIZES = Object.freeze(Object.values(DRAWER_SIZE));

export const DEFAULT_DRAWER_SIZE = DRAWER_SIZE.MD;
