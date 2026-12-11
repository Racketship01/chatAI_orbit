<script setup lang="ts" >
definePageMeta({ layout: 'default' })
const { loggedIn } = useUserSession()
useSeoMeta({
  title: 'Orbit | Chat workspace',
  description: 'Explore ideas in a local, interactive chat prototype.',
})
</script>

<template>
  <footer class="flex justify-center gap-2 p-3.5 text-center text-xs text-muted">
    <BaseGlyph name="lock" class="size-3.5" />{{ loggedIn ? 'Account chats are saved.' : 'Guest chats reset on refresh.' }} Messages are sent to DeepInfra.
  </footer>
</template>
