<script setup lang="ts">
import { computed, ref } from 'vue'

definePageMeta({ layout: false })
const email = ref('')
const password = ref('')
const passwordVisible = ref(false)
const register = ref(false)
const heading = computed(() => `${register.value ? 'Sign up' : 'Sign in'} - Orbit`)
useSeoMeta({ title: heading })
const inputUi = { base: 'h-12 rounded-full px-5 text-center text-base ring-2 ring-accented' }
const { state, signIn, clearError } = useOrbitAuthState()
clearError()
const googleFailed = ref(Boolean(useRoute().query.failed))
const error = computed(() => state.value.failed === 'sign-in'
  ? 'Unable to continue. Check your credentials or try again later.'
  : googleFailed.value ? 'Google sign-in did not complete.' : '')
function switchMode() {
  register.value = !register.value
  password.value = ''
  passwordVisible.value = false
  googleFailed.value = false
  clearError()
}

async function submit() {
  googleFailed.value = false
  if (await signIn(register.value ? 'register' : 'login', email.value, password.value)) {
    window.location.assign('/')
  }
}
</script>
<template>
  <main class="app-canvas flex min-h-dvh flex-col items-center px-5 text-default">
    <section class="my-auto w-full max-w-sm py-12" aria-labelledby="auth-heading">
      <NuxtLink to="/" aria-label="Orbit home" class="mx-auto mb-4 block w-fit rounded-full">
        <OrbitMark class="w-24" />
      </NuxtLink>
      <h1 id="auth-heading" class="mb-10 text-center text-4xl font-semibold tracking-tight text-highlighted">
        {{ heading }}
      </h1>
      <form class="grid gap-5" @submit.prevent="submit">
        <UFormField label="Email" name="email">
          <UInput
            v-model.trim="email"
            class="w-full"
            :ui="inputUi"
            type="email"
            autocomplete="email"
            required
          />
        </UFormField>
        <UFormField :label="register ? 'Create password' : 'Password'" name="password">
          <UInput
            v-model="password"
            class="w-full"
            :ui="{ base: `${inputUi.base} px-16` }"
            :type="passwordVisible ? 'text' : 'password'"
            minlength="8" 
            maxlength="8" 
            :autocomplete="register ? 'new-password' : 'current-password'"
            required
          >
            <template #trailing>
              <UButton
                type="button"
                variant="ghost"
                color="neutral"
                class="grid size-10 place-items-center rounded-full"
                :aria-label="passwordVisible ? 'Hide password' : 'Show password'"
                @click="passwordVisible = !passwordVisible"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  class="size-5"
                >
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  <path v-if="passwordVisible" d="m3 3 18 18" />
                </svg>
              </UButton>
            </template>
          </UInput>
        </UFormField>
        <p v-if="error" class="text-sm text-error" role="alert">{{ error }}</p>
        <UButton type="submit" block class="app-action h-12 rounded-full" :loading="state.pending === 'sign-in'">
          {{ state.pending === 'sign-in' ? (register ? 'Creating account...' : 'Signing in...') : (register ? 'Create account' : 'Sign in') }}
        </UButton>
      </form>
      <p class="mt-5 text-center text-sm">
        {{ register ? 'Already have an account?' : "Don't have an account?" }}
        <button type="button" class="ml-1 font-semibold text-highlighted underline underline-offset-4" :disabled="Boolean(state.pending)" @click="switchMode">
          {{ register ? 'Sign in' : 'Sign up' }}
        </button>
      </p>
      <p class="my-4 text-center text-sm text-muted">or</p>
      <UButton to="/auth/google" external block color="neutral" variant="soft" class="h-12 rounded-full">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 48 48" class="size-5 shrink-0">
          <path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.41h11a9.4 9.4 0 0 1-4.08 6.17v5.12h6.6c3.86-3.56 6.09-8.8 6.09-14.78Z" />
          <path fill="#34A853" d="M24 44c5.51 0 10.13-1.83 13.52-4.76l-6.6-5.12c-1.83 1.21-4.17 1.95-6.92 1.95-5.32 0-9.84-3.59-11.46-8.43H5.74v5.28A20.43 20.43 0 0 0 24 44Z" />
          <path fill="#FBBC05" d="M12.54 27.64a12.1 12.1 0 0 1 0-7.28v-5.28h-6.8a20 20 0 0 0 0 17.84l6.8-5.28Z" />
          <path fill="#EA4335" d="M24 11.93c3.01 0 5.69 1.04 7.82 3.07l5.85-5.85C34.12 5.84 29.51 4 24 4A20.43 20.43 0 0 0 5.74 15.08l6.8 5.28c1.62-4.84 6.14-8.43 11.46-8.43Z" />
        </svg>
        Continue with Google
      </UButton>
      <p class="mt-8 text-center text-sm text-muted">
        <NuxtLink to="/" class="hover:underline">Continue as guest</NuxtLink>
      </p>
    </section>
  </main>
</template>
