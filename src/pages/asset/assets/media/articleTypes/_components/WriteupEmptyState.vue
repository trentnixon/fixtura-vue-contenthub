<template>
  <div class="writeup-empty-state pa-6 pa-md-8">
    <div
      class="writeup-empty-state__layout d-flex flex-column flex-md-row align-start"
    >
      <div
        class="writeup-empty-state__content text-center text-sm-start"
      >
        <p class="text-h6 font-weight-bold mb-2">{{ headline }}</p>
        <p v-if="subhead" class="text-body-2 text-medium-emphasis mb-2">
          {{ subhead }}
        </p>
        <p v-if="description" class="article-body mb-0">{{ description }}</p>
      </div>

      <div v-if="$slots.default" class="writeup-empty-state__aside">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    headline: string;
    description?: string;
    subhead?: string;
  }>(),
  {}
);
</script>

<style scoped>
.writeup-empty-state__layout {
  gap: 20px;
}

.writeup-empty-state__content {
  flex: 1 1 auto;
  min-width: 0;
}

.writeup-empty-state__aside {
  width: 100%;
}

@media (min-width: 600px) {
  .writeup-empty-state__layout {
    gap: 28px;
  }
}

@media (min-width: 960px) {
  .writeup-empty-state__aside {
    flex: 0 0 360px;
    width: 360px;
  }
}
</style>
