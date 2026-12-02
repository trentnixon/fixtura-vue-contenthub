<template>
  <div class="account-stats-rail">
    <div class="account-rail-section-title text-caption text-medium-emphasis">
      Account totals
    </div>
    <div
      v-for="row in totalRows"
      :key="`total-${row.label}`"
      class="account-rail-row d-flex align-center justify-space-between ga-2"
    >
      <div class="d-flex align-center ga-2 min-width-0">
        <v-icon :icon="row.icon" color="accent" size="small" />
        <span class="text-caption text-medium-emphasis">{{ row.label }}</span>
      </div>
      <span class="text-body-2 font-weight-medium flex-shrink-0">{{
        row.value
      }}</span>
    </div>

    <v-divider class="account-rail-divider" />

    <div class="account-rail-section-title text-caption text-medium-emphasis">
      Fixture statistics
    </div>
    <div
      v-for="row in fixtureRows"
      :key="`fixture-${row.label}`"
      class="account-rail-row d-flex align-center justify-space-between ga-2"
    >
      <div class="d-flex align-center ga-2 min-width-0">
        <v-icon :icon="row.icon" color="accent" size="small" />
        <span class="text-caption text-medium-emphasis">{{ row.label }}</span>
      </div>
      <span class="text-body-2 font-weight-medium flex-shrink-0">{{
        row.value
      }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, inject } from "vue";
import { PRESSBOX_COPY } from "@/constants/pressboxCopy";
import { useAccountData } from "@/pages/account/composables/useAccountData";

const icons = inject("icons");
const { metricsOverTime } = useAccountData();

const totalRows = computed(() => {
  const metrics = metricsOverTime.value;
  return [
    {
      icon: icons.bundles.bundle,
      label: "Bundles",
      value: metrics?.totalRenders ?? 0,
    },
    {
      icon: icons.assets.download,
      label: "Total Downloads",
      value: metrics?.totalDownloads ?? 0,
    },
    {
      icon: icons.assets.articles,
      label: PRESSBOX_COPY.stats.totalWriteups,
      value: metrics?.totalAiArticles ?? 0,
    },
  ];
});

const fixtureRows = computed(() => {
  const metrics = metricsOverTime.value;
  const results = metrics?.totalGameResults ?? 0;
  const upcoming = metrics?.totalUpcomingGames ?? 0;
  return [
    {
      icon: icons.ui.date,
      label: "Total Fixtures",
      value: results + upcoming,
    },
    {
      icon: icons.categories.upcoming,
      label: "Upcoming Games",
      value: upcoming,
    },
    {
      icon: icons.categories.results,
      label: "Game Results",
      value: results,
    },
    {
      icon: icons.ui.grades,
      label: "Total Grades",
      value: metrics?.totalGrades ?? 0,
    },
  ];
});
</script>

<style scoped>
.account-stats-rail .account-rail-section-title {
  padding: 0 12px 4px;
}

.account-stats-rail .account-rail-row {
  padding: 3px 12px;
  min-height: 0;
}

.account-stats-rail .account-rail-divider {
  margin: 8px 0;
}
</style>
