<template>
  <section class="render-categories-section grouping-bundle-section">
    <v-card
      class="pa-0 elevation-0 bg-surface rounded-md border grouping-section-card"
      variant="flat"
    >
      <div
        class="render-category-table-toolbar px-3 py-2 d-flex align-center justify-end border-b"
      >
        <v-text-field
          v-model="search"
          density="compact"
          label="Search categories"
          :prepend-inner-icon="icons.bundles.bundleDate"
          variant="solo-filled"
          flat
          hide-details
          single-line
          class="render-category-search"
          clearable
        />
      </div>

      <v-data-table
        :headers="computedHeaders"
        :items="sortedCategoryItems"
        :items-per-page="-1"
        :density="tableDensity === 'compact' ? 'compact' : 'default'"
        class="grouping-asset-table render-category-table mx-auto"
        color="cardNeutral"
        variant="flat"
        rounded="0"
        hover
        hide-default-header
        hide-default-footer
        item-value="category"
        @click:row="onCategoryRowClick"
      >
        <template v-slot:[`item.link`]="{ item }">
          <IconButton
            :to="item.link"
            color="accent"
            :icon="icons.navigation.internalLink"
            size="small"
            variant="tonal"
            :aria-label="`Open ${item.category} bundle`"
          />
        </template>

        <template v-slot:[`item.category`]="{ item }">
          <div class="table-copy text-bold">{{ item.category }}</div>
        </template>

        <template
          v-if="$vuetify.display.mdAndUp"
          v-slot:[`item.downloadCount`]="{ item }"
        >
          <CustomChip
            :color="getAssetCountColor(item.downloadCount)"
            :icon="icons.assets.download"
            :label="`${item.downloadCount} Downloads`"
            size="small"
          />
        </template>

        <template
          v-if="$vuetify.display.mdAndUp"
          v-slot:[`item.articleCount`]="{ item }"
        >
          <CustomChip
            :color="getAssetCountColor(item.articleCount)"
            :icon="icons.assets.articles"
            :label="formatCategoryWriteupCount(item.articleCount)"
            size="small"
          />
        </template>

        <template v-slot:[`item.hasBundleErrors`]="{ item }">
          <CustomChip
            :label="item.hasBundleErrors ? 'Errors' : 'No Errors Detected'"
            :value="!item.hasBundleErrors"
            type="boolean"
            size="small"
          />
        </template>
      </v-data-table>
    </v-card>
  </section>
</template>

<script setup>
import { computed, inject, onMounted, ref, watch } from "vue";
import { useDisplay } from "vuetify";
import { useRouter } from "vue-router";

const icons = inject("icons");
const router = useRouter();

import { useRenderData } from "@/pages/render/composables/useRenderData";
import CustomChip from "@/components/primitives/chips/CustomChip.vue";
import IconButton from "@/components/primitives/buttons/IconButton.vue";
import { formatCategoryWriteupCount } from "@/constants/pressboxCopy";

const RENDER_TABLE_DENSITY_KEY = "fixtura-hub-render-table-density";

const { mdAndUp, lgAndUp } = useDisplay();

const { search, filteredCategoryItems, getAssetCountColor } = useRenderData();

const sortedCategoryItems = computed(() => {
  return [...filteredCategoryItems.value].sort((a, b) =>
    String(a.category ?? "").localeCompare(String(b.category ?? ""), "en", {
      sensitivity: "base",
      numeric: true,
    })
  );
});

const tableDensity = ref("comfortable");

onMounted(() => {
  if (typeof window === "undefined") return;
  const stored = window.localStorage.getItem(RENDER_TABLE_DENSITY_KEY);
  if (stored === "compact" || stored === "comfortable") {
    tableDensity.value = stored;
  }
});

watch(tableDensity, (value) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(RENDER_TABLE_DENSITY_KEY, value);
});

const fullHeaders = [
  { title: "Category", value: "category", align: "start", sortable: true },
  { title: "Downloads", value: "downloadCount", align: "center" },
  { title: "Writeups", value: "articleCount", align: "center" },
  { title: "Bundle health", value: "hasBundleErrors", align: "center" },
  { title: "", value: "link", align: "end", sortable: false },
];

const mediumHeaders = [
  { title: "Category", value: "category", align: "start", sortable: true },
  { title: "Downloads", value: "downloadCount", align: "center" },
  { title: "Writeups", value: "articleCount", align: "center" },
  { title: "Bundle health", value: "hasBundleErrors", align: "center" },
  { title: "", value: "link", align: "end", sortable: false },
];

const smallHeaders = [
  { title: "Category", value: "category", align: "start", sortable: true },
  { title: "Health", value: "hasBundleErrors", align: "center" },
  { title: "", value: "link", align: "end", sortable: false },
];

const computedHeaders = computed(() => {
  if (lgAndUp.value) {
    return fullHeaders;
  }
  if (mdAndUp.value) {
    return mediumHeaders;
  }
  return smallHeaders;
});

function onCategoryRowClick(_event, { item }) {
  router.push(item.link);
}
</script>

<style scoped>
.render-categories-section {
  scroll-margin-top: 16px;
}

.render-category-search {
  max-width: 100%;
  width: 100%;
}

@media (min-width: 600px) {
  .render-category-search {
    max-width: 280px;
  }
}

.grouping-section-card {
  overflow: hidden;
}

.render-category-table-toolbar {
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}

.grouping-asset-table :deep(.v-table) {
  background: transparent;
}

.render-category-table :deep(tbody tr) {
  cursor: pointer;
}
</style>