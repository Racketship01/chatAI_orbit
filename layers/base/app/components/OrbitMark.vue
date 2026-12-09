<template>
  <span aria-hidden="true" class="orbit-mark relative block aspect-[8/5]" />
</template>

<style scoped lang="scss">
.orbit-mark {
  &::before,
  &::after {
    position: absolute;
    border-radius: 50%;
    content: '';
  }

  &::before {
    inset: 0 auto auto 22%;
    width: 59%;
    aspect-ratio: 1;
    background: radial-gradient(
      circle at 31% 21%,
      var(--color-white),
      var(--color-sky-100) 13%,
      var(--color-blue-300) 36%,
      var(--color-blue-500) 58%,
      var(--color-blue-800) 79%,
      var(--color-blue-200)
    );
    box-shadow: 0 0.4em 1em color-mix(in srgb, var(--color-blue-500) 25%, transparent);
  }

  &::after {
    inset: 30% auto auto 3%;
    width: 94%;
    height: 45%;
    rotate: -22deg;
    border: 2px solid var(--color-blue-400);
    border-bottom-color: var(--color-sky-100);
  }
}
</style>
