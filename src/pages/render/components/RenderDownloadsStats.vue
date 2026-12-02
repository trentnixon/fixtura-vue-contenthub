<template>
  <div v-if="variant === 'rail'" class="render-download-stats-rail">
    <template v-if="packMetaRows.length">
      <div
        v-for="row in packMetaRows"
        :key="`meta-${row.label}`"
        class="render-rail-row d-flex align-center justify-space-between ga-2"
      >
        <div class="d-flex align-center ga-2 min-width-0">
          <v-icon :icon="row.icon" color="accent" size="small" />
          <span class="text-caption text-medium-emphasis">{{ row.label }}</span>
        </div>
        <span class="text-body-2 font-weight-medium flex-shrink-0 text-end">{{
          row.value
        }}</span>
      </div>
      <v-divider class="render-rail-divider" />
    </template>
    <div class="render-rail-section-title text-caption text-medium-emphasis">
      {{ breakdownTitle }}
    </div>
    <div
      v-for="row in statRows"
      :key="row.label"
      class="render-rail-row d-flex align-center justify-space-between ga-2"
    >
      <div class="d-flex align-center ga-2 min-width-0">
        <v-icon :icon="row.icon" color="accent" size="small" />
        <span class="text-caption text-medium-emphasis">{{ row.label }}</span>
      </div>
      <span class="text-body-2 font-weight-medium flex-shrink-0">{{
        row.value
      }}</span>
    </div>

    <template v-if="hasFixtureStats">
      <v-divider class="render-rail-divider" />
      <div
        class="render-rail-section-title text-caption text-medium-emphasis"
      >
        Fixture statistics
      </div>
      <div
        v-for="row in fixtureStatRows"
        :key="`fixture-${row.label}`"
        class="render-rail-row d-flex align-center justify-space-between ga-2"
      >
        <div class="d-flex align-center ga-2 min-width-0">
          <v-icon :icon="row.icon" color="accent" size="small" />
          <span class="text-caption text-medium-emphasis">{{ row.label }}</span>
        </div>
        <span class="text-body-2 font-weight-medium flex-shrink-0">{{
          row.value
        }}</span>
      </div>
    </template>

    <v-divider class="render-rail-divider" />
    <div class="render-rail-section-title text-caption text-medium-emphasis">
      Pack status
    </div>
    <div
      v-for="row in packStatusRows"
      :key="`status-${row.name}`"
      class="render-rail-row render-rail-row--status d-flex align-center justify-space-between"
    >
      <span class="text-caption text-medium-emphasis">{{ row.name }}</span>
      <CustomChip
        class="render-rail-chip"
        :label="row.chipLabel"
        :value="row.chipValue"
        type="boolean"
        size="small"
      />
    </div>
    <div class="render-rail-rerender">
      <RenderRerenderActions layout="rail" />
    </div>
  </div>

  <div v-else-if="variant === 'strip'" class="render-download-stats-strip mb-1">
    <template v-if="packMetaRows.length">
      <v-row class="mx-0" dense>
        <v-col
          v-for="row in packMetaRows"
          :key="`strip-meta-${row.label}`"
          cols="12"
          class="render-strip-col"
        >
          <div
            class="render-strip-card d-flex align-center justify-space-between ga-2 rounded-md bg-surface-lighten1"
          >
            <div class="d-flex align-center ga-2 min-width-0">
              <v-icon :icon="row.icon" color="accent" size="small" />
              <span class="text-caption text-medium-emphasis">{{
                row.label
              }}</span>
            </div>
            <span class="text-body-2 font-weight-medium flex-shrink-0">{{
              row.value
            }}</span>
          </div>
        </v-col>
      </v-row>
      <v-divider class="render-strip-divider" />
    </template>
    <div class="render-strip-section-title text-caption text-medium-emphasis">
      {{ breakdownTitle }}
    </div>
    <v-row class="mx-0" dense>
      <v-col
        v-for="row in statRows"
        :key="`strip-${row.label}`"
        cols="12"
        class="render-strip-col"
      >
        <div
          class="render-strip-card d-flex align-center justify-space-between ga-2 rounded-md bg-surface-lighten1"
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

    <template v-if="hasFixtureStats">
      <v-divider class="render-strip-divider" />
      <div
        class="render-strip-section-title text-caption text-medium-emphasis"
      >
        Fixture statistics
      </div>
      <v-row class="mx-0" dense>
        <v-col
          v-for="row in fixtureStatRows"
          :key="`strip-fixture-${row.label}`"
          cols="12"
          class="render-strip-col"
        >
          <div
            class="render-strip-card d-flex align-center justify-space-between ga-2 rounded-md bg-surface-lighten1"
          >
            <div class="d-flex align-center ga-2 min-width-0">
              <v-icon :icon="row.icon" color="accent" size="small" />
              <span class="text-caption text-medium-emphasis">{{
                row.label
              }}</span>
            </div>
            <span class="text-body-2 font-weight-medium flex-shrink-0">{{
              row.value
            }}</span>
          </div>
        </v-col>
      </v-row>
    </template>

    <v-divider class="render-strip-divider" />
    <div class="render-strip-section-title text-caption text-medium-emphasis">
      Pack status
    </div>
    <v-row class="mx-0" dense>
      <v-col
        v-for="row in packStatusRows"
        :key="`strip-status-${row.name}`"
        cols="12"
        class="render-strip-col"
      >
        <div
          class="render-strip-card d-flex align-center justify-space-between ga-2 rounded-md bg-surface-lighten1"
        >
          <span class="text-caption text-medium-emphasis">{{ row.name }}</span>
          <CustomChip
            class="render-rail-chip"
            :label="row.chipLabel"
            :value="row.chipValue"
            type="boolean"
            size="small"
          />
        </div>
      </v-col>
      <v-col cols="12" class="render-strip-col render-strip-col--actions">
        <RenderRerenderActions layout="rail" />
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { computed, inject } from "vue";
import { useRenderData } from "@/pages/render/composables/useRenderData";
import { PRESSBOX_COPY } from "@/constants/pressboxCopy";
import CustomChip from "@/components/primitives/chips/CustomChip.vue";
import RenderRerenderActions from "@/pages/render/components/RenderRerenderActions.vue";

defineProps({
  variant: {
    type: String,
    default: "rail",
    validator: (value) => value === "rail" || value === "strip",
  },
});

const icons = inject("icons");
const {
  packBreakdown,
  getRenderDate,
  getRenderTime,
  renderMetrics,
  getProcessing,
  getComplete,
} = useRenderData();

const breakdownTitle = "Pack breakdown";

const packMetaRows = computed(() => {
  const rows = [];
  const date = getRenderDate.value?.trim();
  if (date) {
    rows.push({
      icon: icons.bundles.bundleDate,
      label: "Bundle date",
      value: date,
    });
  }
  const time = getRenderTime.value?.trim();
  if (time) {
    rows.push({
      icon: icons.clock,
      label: "Processed at",
      value: time,
    });
  }
  return rows;
});

const hasBundleErrors = computed(() => packBreakdown.value.hasErrors);

const packStatusRows = computed(() => [
  {
    name: "Bundle health",
    chipLabel: hasBundleErrors.value ? "Errors" : "Healthy",
    chipValue: !hasBundleErrors.value,
  },
  {
    name: "Processed",
    chipLabel: getProcessing.value ? "In progress" : "Done",
    chipValue: !getProcessing.value,
  },
  {
    name: "Completed",
    chipLabel: getComplete.value ? "Complete" : "Incomplete",
    chipValue: Boolean(getComplete.value),
  },
]);

const hasFixtureStats = computed(() => Boolean(renderMetrics.value?.summary));

const statRows = computed(() => {
  const stats = packBreakdown.value;
  return [
    {
      icon: icons.assets.download,
      label: "Total Downloads",
      value: stats.downloads,
    },
    {
      icon: icons.media.video,
      label: "Total Videos",
      value: stats.videos,
    },
    {
      icon: icons.assets.image,
      label: "Total Images",
      value: stats.images,
    },
    {
      icon: icons.assets.articles,
      label: PRESSBOX_COPY.stats.totalWriteups,
      value: stats.aiWriteups,
    },
  ];
});

const fixtureStatRows = computed(() => {
  const summary = renderMetrics.value?.summary;
  if (!summary) return [];
  return [
    {
      icon: icons.ui.date,
      label: "Total Fixtures",
      value: summary.totalFixtures ?? 0,
    },
    {
      icon: icons.categories.upcoming,
      label: "Upcoming Games",
      value: summary.totalUpcomingGames ?? 0,
    },
    {
      icon: icons.categories.results,
      label: "Game Results",
      value: summary.totalGameResults ?? 0,
    },
    {
      icon: icons.ui.grades,
      label: "Total Grades",
      value: summary.totalGrades ?? 0,
    },
  ];
});
</script>

<style scoped>
.render-download-stats-rail .render-rail-section-title {
  padding: 0 12px 4px;
}

.render-download-stats-rail .render-rail-row {
  padding: 3px 12px;
  min-height: 0;
}

.render-download-stats-rail .render-rail-row--status {
  padding-top: 2px;
  padding-bottom: 2px;
}

.render-download-stats-rail .render-rail-divider {
  margin: 8px 0;
}

.render-download-stats-rail .render-rail-rerender {
  padding: 6px 12px 0;
}

.render-download-stats-rail :deep(.v-chip),
.render-download-stats-strip :deep(.v-chip) {
  margin: 0 !important;
}

.render-download-stats-strip .render-strip-section-title {
  padding: 0 4px 2px;
}

.render-download-stats-strip .render-strip-divider {
  margin: 6px 4px;
}

.render-download-stats-strip .render-strip-col {
  padding: 2px 4px !important;
}

.render-download-stats-strip .render-strip-col--actions {
  padding-top: 4px !important;
}

.render-download-stats-strip .render-strip-card {
  padding: 6px 8px;
}
</style>