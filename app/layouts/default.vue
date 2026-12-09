<script setup lang="ts">
import { ref, nextTick, watch, useTemplateRef } from 'vue'

const { chats, activeId, active, draft, select, send, busy, preview, error, historyError,
  needsTranscript, detailFailed, retryTranscript, limitDialogOpen } = useOrbitChat()
const { loggedIn } = useUserSession()
const desktopClosed = ref(false)
const mobileOpen = ref(false)
const transcript = useTemplateRef<HTMLElement>('transcript')

function setSidebar(open: boolean) {
  desktopClosed.value = !open
  mobileOpen.value = open
}

function restoreDraftFocus(event: Event) {
  const message = document.getElementById('message')
  if (!(message instanceof HTMLTextAreaElement) || message.disabled) return
  event.preventDefault()
  message.focus()
  message.setSelectionRange(message.value.length, message.value.length)
}

function choose(id: string | null) {
  if (busy.value) return
  select(id)
  mobileOpen.value = false
  nextTick(() => document.getElementById('message')?.focus())
}

function start(prompt: string) {
  if (busy.value) return
  choose(null)
  draft.value = prompt
}

watch(
  () => [activeId.value, active.value?.messages?.length, preview.value],
  async () => {
    await nextTick()
    if (transcript.value) transcript.value.scrollTop = transcript.value.scrollHeight
  },
)
</script>

<template>
  <div class="app-canvas flex min-h-dvh">
    <a
      href="#main"
      class="sr-only z-50 rounded bg-white p-2 text-blue-800 focus:not-sr-only focus:absolute"
    >
      Skip to content
    </a>
    <ChatSidebar
      :class="[mobileOpen ? 'flex' : 'hidden', desktopClosed ? 'md:hidden' : 'md:flex']"
      :chats="chats"
      :active-id="activeId"
      @select="choose"
      @example="start"
      @close="setSidebar(false)"
    />
    <main
      id="main"
      tabindex="-1"
      :class="mobileOpen ? 'hidden md:flex' : 'flex'"
      class="relative isolate h-dvh min-w-0 flex-1 flex-col overflow-hidden"
    >
      <header
        class="flex min-h-16 items-center gap-3 border-b border-blue-900/10 px-4 text-sm sm:px-8 dark:border-white/10"
      >
        <UButton
          aria-label="Open sidebar"
          color="neutral"
          variant="ghost"
          :class="desktopClosed ? '' : 'md:hidden'"
          @click="setSidebar(true)"
        >
          <BaseGlyph name="panel" />
        </UButton>
        <span class="text-muted">Workspace</span>
        <span aria-hidden="true" class="text-slate-400">/</span>
        <strong class="truncate">{{ active ? 'Conversation' : 'New chat' }}</strong>
        <UColorModeSwitch
          aria-label="Dark mode"
          class="ml-auto shrink-0"
          :ui="{
            base: 'app-theme-track',
            thumb: 'app-theme-thumb',
            icon: 'app-theme-icon',
          }"
        />
        <UButton v-if="!loggedIn" to="/sign-in" class="app-action shrink-0 rounded-full px-4">
          Sign in
        </UButton>
      </header>
      <div v-if="!active && !busy" class="flex min-h-0 flex-1 overflow-y-auto px-4 sm:px-8">
        <div class="mx-auto my-auto w-full max-w-3xl py-7 text-center">
          <OrbitMark class="mx-auto mb-5 w-32" />
          <p
            class="app-caption app-caption--eyebrow text-blue-800 dark:text-blue-200"
          >
            Orbit workspace
          </p>
          <h1 class="app-display-title mt-2 text-4xl font-semibold sm:text-5xl">
            What's on your mind?
          </h1>
          <p class="mt-3 mb-7 text-sm text-slate-600 sm:text-base dark:text-slate-300">
            A space to think, write, and explore ideas together.
          </p>
          <ChatComposer v-model="draft" :busy="busy" @send="send" />
          <div class="mt-6 mb-3 flex items-center gap-3 text-left">
            <span class="app-caption app-caption--divider text-muted"
              >Try a starting point</span
            ><span class="h-px flex-1 bg-blue-900/10 dark:bg-white/15" />
          </div>
          <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <button
              v-for="item in starters"
              :key="item.title"
              class="app-prompt-card group p-3.5 text-left transition-colors"
              type="button"
              @click="start(item.prompt)"
            >
              <span class="mb-3 flex items-center justify-between"
                ><span class="grid size-8 place-items-center rounded-lg bg-blue-100 text-blue-700"
                  ><BaseGlyph :name="item.icon" class="size-4" /></span
                ><BaseGlyph name="corner" class="size-3.5 text-slate-500 group-hover:text-blue-600"
              /></span>
              <strong class="block text-sm">{{ item.title }}</strong><span
                class="block text-xs text-muted"
                >{{ item.note }}</span
              >
            </button>
          </div>
        </div>
      </div>
      <template v-else>
        <h1 class="sr-only">{{ active?.title || 'New conversation' }}</h1>
        <section
          ref="transcript"
          role="log"
          aria-label="Conversation messages"
          class="min-h-0 flex-1 overflow-y-auto px-4 py-8"
        >
          <div class="mx-auto flex max-w-3xl flex-col gap-5">
            <div v-if="needsTranscript && detailFailed">
              <p role="alert">This conversation could not be loaded.</p>
              <UButton variant="link" @click="retryTranscript">Retry loading messages</UButton>
            </div>
            <p v-else-if="needsTranscript" role="status">Loading messages...</p>
            <article
              v-for="(message, i) in active?.messages"
              :key="i"
              :class="
                message.role === 'user'
                  ? 'self-end bg-blue-700 text-white'
                  : 'self-start bg-white dark:bg-slate-800'
              "
              class="max-w-[90%] rounded-2xl px-5 py-4 shadow-sm"
            >
              <p class="app-caption mb-1">
                {{ message.role === 'user' ? 'You' : 'Orbit' }}
              </p>
              <p class="text-base whitespace-pre-wrap wrap-anywhere">{{ message.text }}</p>
            </article>
            <template v-if="busy">
              <p class="self-end rounded-2xl bg-blue-700 px-5 py-4 whitespace-pre-wrap text-white">{{ draft }}</p>
              <p class="self-start rounded-2xl bg-white px-5 py-4 whitespace-pre-wrap dark:bg-slate-800" :aria-busy="busy">{{ preview || 'Waiting for Orbit…' }}</p>
            </template>
          </div>
        </section>
        <div class="mx-auto w-full max-w-3xl px-4">
          <ChatComposer v-if="!needsTranscript" v-model="draft" :busy="busy" @send="send" />
        </div>
      </template>
      <p v-if="error || historyError" class="p-2 text-center" role="alert">{{ error || 'Saved chats could not be loaded.' }}</p>
      <slot />
    </main>
    <UModal
      v-model:open="limitDialogOpen"
      :content="{ onCloseAutoFocus: restoreDraftFocus }"
      title="Daily chat limit reached"
      description="You can send messages again after midnight UTC. Your draft is still in the message box."
    >
      <template #footer>
        <UButton @click="limitDialogOpen = false">Got it</UButton>
      </template>
    </UModal>
  </div>
</template>
