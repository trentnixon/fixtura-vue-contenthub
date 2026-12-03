<template>
  <v-sheet class="asset-section rounded-md pa-3" border>
    <div
      v-if="title || $slots.actions"
      class="d-flex flex-wrap align-center ga-2 mb-3"
    >
      <h2 v-if="title" class="text-body-2 font-weight-medium mb-0">
        {{ title }}
      </h2>
      <v-spacer />
      <div class="d-flex flex-wrap align-center justify-end ga-2">
        <slot name="actions" />
      </div>
    </div>
    <slot />
  </v-sheet>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: "",
  },
});
</script>
