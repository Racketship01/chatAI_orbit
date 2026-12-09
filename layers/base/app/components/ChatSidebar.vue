<script setup lang="ts">
defineProps<{ chats: { id: string; title: string }[]; activeId: string | null }>()
defineEmits<{ select: [id: string | null]; close: []; example: [prompt: string] }>()
const { loggedIn, user, state, signOut: endSession } = useOrbitAuthState()
const accountLabel = computed(() => {
  if (!loggedIn.value) return 'Guest Workspace'
  const prefix = user.value?.email.split('@')[0] || 'Account'
  const name = user.value?.displayName || prefix.charAt(0).toUpperCase() + prefix.slice(1)
  return `${name} Workspace`
})
async function signOut() {
  if (await endSession()) window.location.assign('/')
}
</script>

<template>
  <aside
    aria-label="Chat navigation"
    class="flex h-dvh w-full shrink-0 flex-col border-r border-slate-200/80 bg-slate-50 px-5 py-5 text-slate-800 md:w-64 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
  >
    <div class="flex items-center gap-2.5">
      <span class="grid size-9 place-items-center rounded-xl bg-blue-600 text-white"
        ><BaseGlyph name="orbit" class="size-6"
      /></span>
      <span class="text-2xl font-semibold tracking-tighter">Orbit</span>
      <UButton
        variant="ghost"
        color="neutral"
        aria-label="Collapse sidebar"
        class="ml-auto"
        @click="$emit('close')"
        ><BaseGlyph name="panel"
      /></UButton>
    </div>
    <UButton
      block
      class="app-action mt-9 justify-start rounded-xl px-4 py-3 font-semibold"
      @click="$emit('select', null)"
      ><BaseGlyph name="plus" /> New chat</UButton
    >
    <nav class="mt-9 min-h-0 flex-1 overflow-y-auto text-sm">
      <p class="app-caption app-caption--section mb-3 text-muted">
        Conversation history
      </p>
      <p
        v-if="!chats.length"
        class="rounded-xl border border-dashed border-slate-300 p-3 text-sm text-muted dark:border-slate-600"
      >
        Your chats will appear here.
      </p>
      <button
        v-for="chat in chats"
        :key="chat.id"
        type="button"
        :aria-current="activeId === chat.id ? 'true' : undefined"
        class="flex w-full items-center gap-2 rounded-lg px-2 py-2.5 text-left hover:bg-blue-100 aria-current:bg-blue-100 dark:hover:bg-slate-800 dark:aria-current:bg-slate-800"
        @click="$emit('select', chat.id)"
      >
        <BaseGlyph name="chat" class="size-4" /><span class="truncate">{{ chat.title }}</span>
      </button>
      <p class="app-caption app-caption--section mt-9 mb-3 text-muted">
        Explore starters
      </p>
      <button
        v-for="item in starters"
        :key="item.title"
        type="button"
        class="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-blue-100 dark:hover:bg-slate-800"
        @click="$emit('example', item.prompt)"
      >
        <BaseGlyph :name="item.icon" class="size-4 text-blue-500" />{{ item.note }}
      </button>
    </nav>
    <div class="flex items-center gap-3 border-t border-default pt-4">
      <span
        aria-hidden="true"
        class="grid size-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-blue-200 to-indigo-300 text-sm font-semibold text-indigo-900"
        >{{ Array.from(accountLabel)[0]?.toUpperCase() }}</span
      >
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold" :title="accountLabel">{{ accountLabel }}</p>
        <UButton
          v-if="loggedIn"
          variant="link"
          class="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          :loading="state.pending === 'sign-out'"
          @click="signOut"
        >
          Sign out
        </UButton>
        <p v-if="state.failed === 'sign-out'" role="alert">Unable to sign out. Please retry.</p>
      </div>
    </div>
  </aside>
</template>
