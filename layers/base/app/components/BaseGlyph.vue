<script setup lang="ts">
const paths = {
  orbit: 'M20 10a8 8 0 1 1-6-6 M2 18c2 3 22-7 20-11-1-2-7 0-11 2',
  plus: 'M12 5v14M5 12h14',
  panel: 'M4 4h16v16H4zM9 4v16',
  chat: 'M20 15a3 3 0 0 1-3 3H9l-5 3v-5a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3z',
  spark: 'm12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z',
  pen: 'm4 16 12-12 4 4L8 20l-5 1zM14 6l4 4',
  book: 'M12 6v14M12 6C9 4 6 4 2 5v13c4-1 7-1 10 2 3-3 6-3 10-2V5c-4-1-7-1-10 1z',
  map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
  arrow: 'M12 19V5m-6 6 6-6 6 6',
  corner: 'M6 18 18 6M7 6h11v11',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
} as const
defineProps<{ name: keyof typeof paths }>()
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="size-5 shrink-0"
  >
    <path :d="paths[name]" />
  </svg>
</template>
