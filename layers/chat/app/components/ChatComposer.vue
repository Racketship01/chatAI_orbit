<script setup lang="ts">
const draft = defineModel<string>({ required: true })
defineProps<{ busy?: boolean }>()
const emit = defineEmits<{ send: [] }>()

function onKey(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    emit('send')
  }
}
</script>

<template>
  <form
    class="app-input-panel p-4 text-left"
    @submit.prevent="emit('send')"
  >
    <textarea
      id="message"
      v-model="draft"
      :disabled="busy"
      aria-label="Message Orbit"
      placeholder="Ask anything, or start with an idea..."
      rows="2"
      maxlength="8000"
      class="block w-full resize-none rounded-lg px-1 text-base text-highlighted outline-none placeholder:text-slate-500"
      @keydown="onKey"
    />
    <div class="mt-2 flex items-center justify-between">
      <span
        class="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-200"
        ><BaseGlyph name="orbit" class="size-4" />Orbit Chat</span
      >
      <UButton
        type="submit"
        :disabled="busy || !draft.trim()"
        :loading="busy"
        aria-label="Send message"
        class="app-action grid size-10 place-items-center rounded-full"
        ><BaseGlyph name="arrow"
      /></UButton>
    </div>
  </form>
</template>
