<template>
  <v-sheet
    class="grouping-hero-card rounded-md pa-3 mb-0"
    elevation="0"
    tag="header"
  >
    <template v-if="showPageLoading">
      <v-skeleton-loader type="text" class="mb-2" />
      <span class="sr-only">{{ loadingStateMessage }}</span>
      <p
        class="text-body-2 text-medium-emphasis mb-0"
        aria-live="polite"
        aria-busy="true"
      >
        {{ loadingStateMessage }}
      </p>
    </template>

    <template v-else>
      <nav
        class="grouping-hero d-flex flex-wrap align-center ga-2"
        aria-label="Bundle context"
      >
        <router-link
          :to="renderOverviewLink"
          class="grouping-hero-link d-inline-flex align-center ga-1 text-primary font-weight-medium text-body-2"
        >
          <v-icon :icon="icons.chevronLeft" size="small" aria-hidden="true" />
          Back to render
        </router-link>
        <span class="text-medium-emphasis" aria-hidden="true">·</span>
        <span
          class="d-inline-flex align-center ga-1 text-body-2 font-weight-medium"
        >
          <v-icon
            :icon="sportIcon"
            color="accent"
            size="small"
            :aria-label="sport"
          />
          {{ bundleLabel }}
        </span>
        <template v-if="renderDate">
          <span class="text-medium-emphasis" aria-hidden="true">·</span>
          <span class="text-body-2 text-medium-emphasis">{{ renderDate }}</span>
        </template>
      </nav>

      <v-alert
        v-if="showHeroError"
        class="mt-3 mb-0"
        type="error"
        variant="tonal"
        density="compact"
        :text="heroErrorMessage"
      />
    </template>
  </v-sheet>
</template>

<script setup>
import { computed, inject, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useRenderData } from "@/pages/render/composables/useRenderData";
import { useRenderGroupingData } from "@/pages/grouping/composables/useRenderGroupingData";
import { useGroupingPageLoading } from "@/pages/grouping/composables/useGroupingPageLoading";

const icons = inject("icons");
const route = useRoute();
const accountId = ref(Number(route.params.accountid));
const renderId = ref(Number(route.params.renderid));
const sport = ref(String(route.params.sport || ""));
const groupingCategory = ref(
  decodeURIComponent(String(route.params.groupingcategory))
);

const { getRenderDate } = useRenderData();
const { error, isGroupingForCurrentRoute } = useRenderGroupingData();
const { showPageLoading } = useGroupingPageLoading();

function formatGroupingLabel(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "Category";
  return trimmed
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

const bundleLabel = computed(
  () => `${formatGroupingLabel(groupingCategory.value)} bundle`
);

const renderDate = computed(() => getRenderDate.value?.trim() || "");

const renderOverviewLink = computed(
  () => `/${accountId.value}/${sport.value}/${renderId.value}/`
);

const sportIcon = computed(() => {
  const key = sport.value.trim().toLowerCase();
  if (key === "cricket") return icons.categories.batting;
  return icons.categories.results;
});

const loadingStateMessage = computed(
  () =>
    `Loading assets for ${formatGroupingLabel(groupingCategory.value)} in this render…`
);

const showHeroError = computed(
  () =>
    !showPageLoading.value &&
    Boolean(error.value) &&
    !isGroupingForCurrentRoute.value
);

const heroErrorMessage = computed(() => {
  const message = error.value?.trim();
  if (message) return message;
  return `We couldn’t load ${bundleLabel.value}. Try again or return to the render overview.`;
});

watch(
  () => route.params,
  (newParams) => {
    accountId.value = Number(newParams.accountid);
    renderId.value = Number(newParams.renderid);
    sport.value = String(newParams.sport || "");
    groupingCategory.value = decodeURIComponent(
      String(newParams.groupingcategory || "")
    );
  }
);
</script>

<style scoped>
.grouping-hero-card {
  background-color: rgba(var(--v-theme-accent), 0.05);
}

.grouping-hero-link {
  text-decoration: none;
}

.grouping-hero-link:hover {
  text-decoration: underline;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>