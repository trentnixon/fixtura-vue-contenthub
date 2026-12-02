<script setup>
import { watch } from "vue";
// Vuetify keeps group open state internal and starts every group closed.
// This must render inside the v-data-table `top` slot so it can reach that state.
import { useGroupBy } from "vuetify/lib/components/VDataTable/composables/group.js";

const props = defineProps({
  groupIds: {
    type: Array,
    default: () => [],
  },
});

const { opened } = useGroupBy();

// Only auto-open groups we have not seen yet, so a month the user collapses stays collapsed.
const seenGroupIds = new Set();

watch(
  () => props.groupIds,
  (ids) => {
    const fresh = ids.filter((id) => !seenGroupIds.has(id));
    if (!fresh.length) return;
    fresh.forEach((id) => seenGroupIds.add(id));
    opened.value = new Set([...opened.value, ...fresh]);
  },
  { immediate: true }
);
</script>

<template>
  <span hidden />
</template>
