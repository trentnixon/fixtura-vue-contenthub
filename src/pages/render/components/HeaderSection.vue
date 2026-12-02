<template>
  <v-sheet
    class="render-hero-card rounded-md pa-3 mb-0"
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
        class="render-hero d-flex flex-wrap align-center ga-2"
        aria-label="Pack context"
      >
        <router-link
          :to="accountOverviewLink"
          class="render-hero-link d-inline-flex align-center ga-1 text-primary font-weight-medium text-body-2"
        >
          <v-icon :icon="icons.chevronLeft" size="small" aria-hidden="true" />
          Back to account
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
          {{ packLabel }}
        </span>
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
import { useRenderPageLoading } from "@/pages/render/composables/useRenderPageLoading";

const icons = inject("icons");
const route = useRoute();
const accountId = ref(Number(route.params.accountid));
const renderId = ref(Number(route.params.renderid));
const sport = ref(String(route.params.sport || ""));

const { showPageLoading, error } = useRenderPageLoading();

const packLabel = computed(() => `Render #${renderId.value}`);

const accountOverviewLink = computed(() => `/${accountId.value}/`);

const sportIcon = computed(() => {
  const key = sport.value.trim().toLowerCase();
  if (key === "cricket") return icons.categories.batting;
  return icons.categories.results;
});

const loadingStateMessage = computed(
  () => `Loading pack overview for render #${renderId.value}…`
);

const showHeroError = computed(
  () => !showPageLoading.value && Boolean(error.value)
);

const heroErrorMessage = computed(() => {
  const message =
    typeof error.value === "string" ? error.value.trim() : "";
  if (message) return message;
  return "We couldn’t load this pack. Try again or return to your account.";
});

watch(
  () => route.params,
  (newParams) => {
    accountId.value = Number(newParams.accountid);
    renderId.value = Number(newParams.renderid);
    sport.value = String(newParams.sport || "");
  }
);
</script>

<style scoped>
.render-hero-card {
  background-color: rgba(var(--v-theme-accent), 0.05);
}

.render-hero-link {
  text-decoration: none;
}

.render-hero-link:hover {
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