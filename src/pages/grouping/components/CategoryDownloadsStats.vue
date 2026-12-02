<template>
  <div v-if="variant === 'rail'" class="grouping-download-stats-rail">
    <div class="text-caption text-medium-emphasis mb-2 px-3">
      {{ breakdownTitle }}
    </div>
    <div
      v-for="row in statRows"
      :key="row.label"
      class="d-flex align-center justify-space-between py-2 px-3 ga-2"
    >
      <div class="d-flex align-center ga-2 min-width-0">
        <v-icon :icon="row.icon" color="accent" size="small" />
        <span class="text-caption text-medium-emphasis">{{ row.label }}</span>
      </div>
      <span
        class="text-body-2 font-weight-medium flex-shrink-0"
        :class="row.valueClass"
      >{{
        row.value
      }}</span>
    </div>
    <v-divider class="my-2" />
    <div class="d-flex align-center justify-space-between py-2 px-3">
      <span class="text-caption text-medium-emphasis">Bundle health</span>
      <CustomChip
        class="ma-0"
        :label="errorChipLabel"
        :value="!hasBundleErrors"
        type="boolean"
      />
    </div>
    <div class="px-3 pt-2 pb-1">
      <GroupingRerenderActions layout="rail" />
    </div>
  </div>

  <div v-else-if="variant === 'strip'" class="mb-2">
    <div class="text-caption text-medium-emphasis mb-2 px-1">{{ breakdownTitle }}</div>
    <v-row class="mx-0" dense>
    <v-col
      v-for="row in statRows"
      :key="`strip-${row.label}`"
      cols="12"
      class="pa-1"
    >
      <div
        class="d-flex align-center justify-space-between ga-2 pa-2 rounded-md bg-surface-lighten1"
      >
        <div class="d-flex align-center ga-2 min-width-0">
          <v-icon :icon="row.icon" color="accent" size="small" />
          <span class="text-caption text-medium-emphasis">{{ row.label }}</span>
        </div>
        <span class="text-body-2 font-weight-medium flex-shrink-0">{{
          row.value
        }}</span>
      </div>
    </v-col>
    </v-row>
    <v-divider class="my-2 mx-1" />
    <v-row class="mx-0" dense>
      <v-col cols="12" class="pa-1">
        <div
          class="d-flex align-center justify-space-between ga-2 pa-2 rounded-md bg-surface-lighten1"
        >
          <span class="text-caption text-medium-emphasis">Bundle health</span>
          <CustomChip
            class="ma-0"
            :label="errorChipLabel"
            :value="!hasBundleErrors"
            type="boolean"
            size="small"
          />
        </div>
        <div class="px-1 pt-2">
          <GroupingRerenderActions layout="rail" />
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { computed, inject, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useRenderGroupingData } from "@/pages/grouping/composables/useRenderGroupingData";
import { PRESSBOX_COPY } from "@/constants/pressboxCopy";
import CustomChip from "@/components/primitives/chips/CustomChip.vue";
import GroupingRerenderActions from "@/pages/grouping/components/GroupingRerenderActions.vue";

defineProps({
  variant: {
    type: String,
    default: "rail",
    validator: (value) => value === "rail" || value === "strip",
  },
});

const icons = inject("icons");
const route = useRoute();
const { getSelectedCategoryStats } = useRenderGroupingData();

const groupingCategory = ref(
  decodeURIComponent(String(route.params.groupingcategory || ""))
);

watch(
  () => route.params.groupingcategory,
  (value) => {
    groupingCategory.value = decodeURIComponent(String(value || ""));
  }
);

function formatGroupingLabel(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return "Bundle";
  return trimmed
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

const breakdownTitle = computed(() => {
  const label = formatGroupingLabel(groupingCategory.value);
  return `${label} bundle breakdown`;
});

const hasBundleErrors = computed(
  () => getSelectedCategoryStats.value?.hasErrors === true
);

const errorChipLabel = computed(() =>
  hasBundleErrors.value ? "Errors" : "No Errors Detected"
);

const statRows = computed(() => {
  const stats = getSelectedCategoryStats.value;
  return [
    {
      icon: icons.assets.download,
      label: "Total Downloads",
      value: stats?.downloads ?? 0,
    },
    {
      icon: icons.media.video,
      label: "Total Videos",
      value: stats?.videos ?? 0,
    },
    {
      icon: icons.assets.image,
      label: "Total Images",
      value: stats?.images ?? 0,
    },
    {
      icon: icons.assets.articles,
      label: PRESSBOX_COPY.stats.totalWriteups,
      value: stats?.aiWriteups ?? 0,
    },
  ];
});
</script>