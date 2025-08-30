<template>
  <router-view />
</template>

<script setup lang="ts">
</script>

<style>
  :root { color-scheme: light dark; }
  *, *::before, *::after { box-sizing: border-box; }
  html, body { max-width: 100%; overflow-x: hidden; }
  body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; }

  /* Global button styles using platform colors */
  :root { --primary: var(--primary, #313f96); --secondary: var(--secondary, #f6d027); }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid #d0d7de;
    background: #fff;
    color: #111827;
    text-decoration: none;
    cursor: pointer;
    transition: background-color .15s ease, color .15s ease, border-color .15s ease, box-shadow .15s ease;
  }
  .btn:disabled, .btn[aria-disabled="true"] { opacity: .6; cursor: not-allowed; }

  .btn-primary {
    background: var(--primary);
    border-color: var(--primary);
    color: #ffffff;
  }
  .btn-primary:hover { filter: brightness(0.95); }
  .btn-primary:focus { outline: 2px solid color-mix(in srgb, var(--primary) 60%, white); outline-offset: 2px; }

  .btn-secondary {
    background: var(--secondary);
    border-color: var(--secondary);
    color: #1a1a1a;
  }
  .btn-secondary:hover { filter: brightness(0.97); }
  .btn-secondary:focus { outline: 2px solid color-mix(in srgb, var(--secondary) 60%, white); outline-offset: 2px; }
</style>
