<template>
  <nav class="su-breadcrumb" aria-label="Fil d'Ariane">
    <ol>
      <li v-for="(item, idx) in items" :key="idx" class="crumb">
        <template v-if="item.to && idx < items.length - 1">
          <router-link class="link" :to="item.to">
            <span v-if="idx === 0" class="icon" aria-hidden="true">{{ homeEmoji }}</span>
            <span>{{ item.label }}</span>
          </router-link>
        </template>
        <template v-else>
          <span class="current" aria-current="page">
            <span v-if="idx === 0" class="icon" aria-hidden="true">{{ homeEmoji }}</span>
            {{ item.label }}
          </span>
        </template>
        <span v-if="idx < items.length - 1" class="sep" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

interface BreadcrumbItem {
  label: string
  to?: RouteLocationRaw
}

withDefaults(defineProps<{ items: BreadcrumbItem[]; showHomeIcon?: boolean }>(), {
  showHomeIcon: true,
})

const homeEmoji = '🏠'
</script>

<style scoped>
.su-breadcrumb {
  --bc-bg: #f8fafc; /* slate-50 */
  --bc-text: #334155; /* slate-700 */
  --bc-muted: #94a3b8; /* slate-400 */
  --bc-active: #0f172a; /* slate-900 */
  --bc-link-bg: #ffffff;
  --bc-link-border: #e5e7eb;

  background: var(--bc-bg);
  border: 1px solid var(--bc-link-border);
  border-radius: 12px;
  padding: 10px 12px;
}

.su-breadcrumb ol {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  margin: 0;
  flex-wrap: wrap;
}

.crumb { display: inline-flex; align-items: center; gap: 8px; }
.sep { color: var(--bc-muted); display: inline-flex; }

.link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  color: var(--bc-text);
  background: var(--bc-link-bg);
  border: 1px solid var(--bc-link-border);
  padding: 6px 10px;
  border-radius: 999px;
  transition: background .2s ease, color .2s ease, box-shadow .2s ease;
}
.link:hover { color: var(--bc-active); box-shadow: 0 1px 2px rgba(0,0,0,0.06); }

.current {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--bc-active);
  font-weight: 600;
  padding: 6px 10px;
}

.icon { font-size: 14px; line-height: 1; }
</style>
