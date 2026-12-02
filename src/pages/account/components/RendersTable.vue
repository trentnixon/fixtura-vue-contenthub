<template>
  <section class="account-bundles-section">
    <v-card
      class="pa-0 elevation-0 bg-surface rounded-md border account-bundles-card"
      variant="flat"
    >
      <div
        class="account-bundles-toolbar px-3 py-2 d-flex flex-wrap align-center justify-space-between ga-2 border-b"
      >
        <v-btn-toggle
          v-model="listingView"
          mandatory
          density="compact"
          divided
          color="primary"
          class="account-bundles-view-toggle flex-shrink-0"
        >
          <v-btn value="table" size="small" aria-label="Table view">
            <v-icon :icon="icons.ui.table" size="small" />
            <v-tooltip activator="parent" location="bottom">Table</v-tooltip>
          </v-btn>
          <v-btn value="grid" size="small" aria-label="Grid view">
            <v-icon icon="mdi-view-grid-outline" size="small" />
            <v-tooltip activator="parent" location="bottom">Grid</v-tooltip>
          </v-btn>
        </v-btn-toggle>
        <v-text-field
          v-model="search"
          density="compact"
          label="Search bundles"
          :prepend-inner-icon="icons.bundles.bundle"
          variant="solo-filled"
          flat
          hide-details
          single-line
          clearable
          class="account-bundles-search"
        />
      </div>

      <p
        v-if="!sortedRenders.length"
        class="text-body-2 text-medium-emphasis pa-4 mb-0"
      >
        No bundles match that search.
      </p>

      <v-row v-else-if="listingView === 'grid'" class="ma-0 pa-2" dense>
        <v-col
          v-for="item in sortedRenders"
          :key="item.id"
          cols="12"
          sm="6"
          xl="4"
        >
          <v-card
            class="account-bundle-tile h-100"
            :class="{
              'account-bundle-tile--latest': isLatestBundle(item),
              'account-bundle-tile--recent':
                isRecentBundle(item) && !isLatestBundle(item),
            }"
            variant="flat"
            border
            rounded="md"
            hover
            :to="renderLink(item.id)"
            :aria-label="`Open ${isLatestBundle(item) ? 'latest ' : ''}bundle ${item.created ?? item.id}`"
          >
            <div
              class="d-flex align-start justify-space-between ga-2 pa-3 pb-1"
            >
              <div class="min-width-0">
                <div class="d-flex align-center ga-2 min-width-0">
                  <div class="text-body-1 font-weight-bold text-truncate">
                    {{ item.created }}
                  </div>
                  <span
                    v-if="isLatestBundle(item)"
                    class="text-caption font-weight-medium text-accent flex-shrink-0"
                  >
                    Latest
                  </span>
                </div>
                <CustomChip
                  class="account-bundle-complete-chip mt-1"
                  :label="item.Complete ? 'Complete' : 'Incomplete'"
                  :value="Boolean(item.Complete)"
                  type="boolean"
                  size="small"
                />
              </div>
              <v-icon
                :icon="icons.navigation.internalLink"
                color="accent"
                size="small"
                class="flex-shrink-0"
              />
            </div>

            <div class="account-bundle-stats d-flex flex-wrap ga-1 px-3 pb-3">
              <CustomChip
                v-for="stat in bundleStats(item)"
                :key="stat.label"
                :icon="stat.icon"
                :label="`${stat.value} ${stat.label}`"
                :value="stat.value"
                size="small"
              />
            </div>

          </v-card>
        </v-col>
      </v-row>

      <v-data-table
        v-else
        :headers="computedHeaders"
        :items="tableRenders"
        :items-per-page="-1"
        :group-by="[{ key: 'monthKey', order: 'desc' }]"
        class="grouping-asset-table account-bundles-table mx-auto"
        color="cardNeutral"
        variant="flat"
        rounded="0"
        hover
        hide-default-header
        hide-default-footer
        item-value="id"
        :sort-by="[{ key: 'id', order: 'desc' }]"
        :row-props="bundleRowProps"
        @click:row="onBundleRowClick"
      >
        <template #top>
          <OpenBundleMonthGroups :group-ids="monthGroupIds" />
        </template>

        <template #group-header="{ item, columns, isGroupOpen, toggleGroup }">
          <tr class="account-bundle-month-row">
            <td :colspan="columns.length" class="pa-0">
              <button
                type="button"
                class="account-bundle-month-toggle d-flex align-center ga-2 w-100 px-4 py-2"
                :aria-expanded="isGroupOpen(item) ? 'true' : 'false'"
                @click="toggleGroup(item)"
              >
                <v-icon
                  :icon="
                    isGroupOpen(item) ? icons.ui.arrowDown : icons.ui.arrowRight
                  "
                  size="small"
                />
                <span class="text-body-2 font-weight-bold">{{
                  monthLabelFor(item.value)
                }}</span>
                <span class="text-caption text-medium-emphasis">
                  {{ monthBundleCount(item.value) }}
                </span>
              </button>
            </td>
          </tr>
        </template>

        <template v-slot:[`item.created`]="{ item }">
          <div class="d-flex align-start ga-2">
            <span
              class="status-dot status-dot--top flex-shrink-0"
              :class="item.Complete ? 'status-dot--success' : 'status-dot--idle'"
              aria-hidden="true"
            />
            <div class="table-date-stack">
              <div class="text-body-1 font-weight-bold">
                {{ item.dayLabel }}
              </div>
              <div
                v-if="item.time"
                class="text-caption text-medium-emphasis"
              >
                {{ item.time }}
              </div>
            </div>
            <v-tooltip activator="parent" location="top">
              {{
                item.Complete
                  ? "Bundle is complete"
                  : "Bundle is not complete yet"
              }}
            </v-tooltip>
          </div>
        </template>

        <template
          v-if="$vuetify.display.mdAndUp"
          v-slot:[`item.daysAgo`]="{ item }"
        >
          <div class="text-body-2 text-medium-emphasis text-end">
            {{ bundleAgeLabel(item) || "—" }}
          </div>
        </template>

        <template
          v-if="$vuetify.display.mdAndUp"
          v-slot:[`item.downloads_count`]="{ item }"
        >
          <div class="table-stat text-end">
            <div class="text-body-1 font-weight-medium">
              {{ item.downloads_count ?? 0 }}
            </div>
            <div class="text-caption text-medium-emphasis">Downloads</div>
          </div>
        </template>

        <template
          v-if="$vuetify.display.lgAndUp"
          v-slot:[`item.game_results_in_renders_count`]="{ item }"
        >
          <div class="table-stat text-end">
            <div class="text-body-1 font-weight-medium">
              {{ item.game_results_in_renders_count ?? 0 }}
            </div>
            <div class="text-caption text-medium-emphasis">Results</div>
          </div>
        </template>

        <template
          v-if="$vuetify.display.lgAndUp"
          v-slot:[`item.upcoming_games_in_renders_count`]="{ item }"
        >
          <div class="table-stat text-end">
            <div class="text-body-1 font-weight-medium">
              {{ item.upcoming_games_in_renders_count ?? 0 }}
            </div>
            <div class="text-caption text-medium-emphasis">Upcoming</div>
          </div>
        </template>

        <template
          v-if="$vuetify.display.lgAndUp"
          v-slot:[`item.grades_in_renders_count`]="{ item }"
        >
          <div class="table-stat text-end">
            <div class="text-body-1 font-weight-medium">
              {{ item.grades_in_renders_count ?? 0 }}
            </div>
            <div class="text-caption text-medium-emphasis">Grades</div>
          </div>
        </template>

        <template v-slot:[`item.link`]="{ item }">
          <IconButton
            :to="renderLink(item.id)"
            color="accent"
            :icon="icons.navigation.internalLink"
            size="small"
            variant="tonal"
            :aria-label="`Open bundle ${item.created ?? item.id}`"
          />
        </template>
      </v-data-table>
    </v-card>
  </section>
</template>

<script setup>
import { computed, inject, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDisplay } from "vuetify";
import CustomChip from "@/components/primitives/chips/CustomChip.vue";
import IconButton from "@/components/primitives/buttons/IconButton.vue";
import OpenBundleMonthGroups from "@/pages/account/components/OpenBundleMonthGroups.vue";
import { useAccountData } from "@/pages/account/composables/useAccountData";

const icons = inject("icons");
const router = useRouter();
const route = useRoute();
const { mdAndUp, lgAndUp } = useDisplay();

const BUNDLE_VIEW_KEY = "fixtura-hub-account-bundle-view";

const { getAccountRenders, getAccountSport } = useAccountData();

const search = ref("");
const listingView = ref("table");

onMounted(() => {
  if (typeof window === "undefined") return;
  const stored = window.localStorage.getItem(BUNDLE_VIEW_KEY);
  if (stored === "table" || stored === "grid") {
    listingView.value = stored;
  }
});

watch(listingView, (value) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(BUNDLE_VIEW_KEY, value);
});

const renders = computed(() => getAccountRenders.value ?? []);

const fullHeaders = [
  { title: "Bundles", value: "created", align: "start" },
  { title: "Days ago", value: "daysAgo", align: "end", sortable: false },
  { title: "Results", value: "game_results_in_renders_count", align: "end" },
  {
    title: "Upcoming",
    value: "upcoming_games_in_renders_count",
    align: "end",
  },
  { title: "Grades", value: "grades_in_renders_count", align: "end" },
  { title: "Downloads", value: "downloads_count", align: "end" },
  { title: "", value: "link", align: "end", sortable: false },
];

const mediumHeaders = [
  { title: "Bundles", value: "created", align: "start" },
  { title: "Days ago", value: "daysAgo", align: "end", sortable: false },
  { title: "Downloads", value: "downloads_count", align: "end" },
  { title: "", value: "link", align: "end", sortable: false },
];

const smallHeaders = [
  { title: "Bundles", value: "created", align: "start" },
  { title: "", value: "link", align: "end", sortable: false },
];

const computedHeaders = computed(() => {
  if (lgAndUp.value) return fullHeaders;
  if (mdAndUp.value) return mediumHeaders;
  return smallHeaders;
});

const filteredRenders = computed(() => {
  const term = search.value?.trim().toLowerCase();
  if (!term) return renders.value;
  return renders.value.filter((item) =>
    [item.Name, item.created].some((field) =>
      String(field ?? "")
        .toLowerCase()
        .includes(term)
    )
  );
});

const sortedRenders = computed(() =>
  [...filteredRenders.value].sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
);

const UNDATED_MONTH_KEY = "0000-00";

/** Month heading key ("2026-12") and day-only label ("Wed 2nd") for table grouping. */
const tableRenders = computed(() =>
  sortedRenders.value.map((item) => {
    const created = parseBundleCreated(item.created, item.time);
    const monthKey = created
      ? `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}`
      : UNDATED_MONTH_KEY;
    return {
      ...item,
      monthKey,
      dayLabel: bundleDayLabel(item.created),
    };
  })
);

/** Vuetify group ids are `root_<groupKey>_<value>` for a single-level group-by. */
const monthGroupIds = computed(() => {
  const keys = new Set(tableRenders.value.map((item) => item.monthKey));
  return [...keys].map((key) => `root_monthKey_${key}`);
});

function bundleDayLabel(created) {
  const text = String(created ?? "").trim();
  return text.replace(/\s+[A-Za-z]+$/, "") || text;
}

function monthLabelFor(monthKey) {
  if (monthKey === UNDATED_MONTH_KEY) return "Date unknown";
  const [year, month] = String(monthKey).split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-AU", {
    month: "long",
    year: "numeric",
  });
}

function monthBundleCount(monthKey) {
  const count = tableRenders.value.filter(
    (item) => item.monthKey === monthKey
  ).length;
  return count === 1 ? "1 bundle" : `${count} bundles`;
}

const latestRenderId = computed(() =>
  renders.value.reduce(
    (latest, item) => Math.max(latest, item.id ?? 0),
    0
  )
);

function isLatestBundle(item) {
  return latestRenderId.value > 0 && item.id === latestRenderId.value;
}

const BUNDLE_MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/** Payload dates are "Wed 2nd December" plus "HH:mm", with no year. */
function parseBundleCreated(created, time) {
  const match = String(created ?? "")
    .trim()
    .match(/^[A-Za-z]{3}\s+(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)/i);
  if (!match) return null;

  const day = Number(match[1]);
  const month = BUNDLE_MONTHS.indexOf(match[2].toLowerCase());
  if (month < 0 || day < 1 || day > 31) return null;

  const timeMatch = String(time ?? "").match(/^(\d{1,2}):(\d{2})/);
  const hours = timeMatch ? Number(timeMatch[1]) : 0;
  const minutes = timeMatch ? Number(timeMatch[2]) : 0;

  const now = new Date();
  let date = new Date(now.getFullYear(), month, day, hours, minutes, 0, 0);
  if (date.getMonth() !== month || date.getDate() !== day) return null;
  if (date.getTime() > now.getTime()) {
    date = new Date(now.getFullYear() - 1, month, day, hours, minutes, 0, 0);
  }
  return date;
}

/** "Today", "Yesterday", or "N days ago"; empty when the date cannot be parsed. */
function bundleAgeLabel(item) {
  const created = parseBundleCreated(item.created, item.time);
  if (!created) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  created.setHours(0, 0, 0, 0);
  const days = Math.round((today.getTime() - created.getTime()) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function isRecentBundle(item) {
  const created = parseBundleCreated(item.created, item.time);
  if (!created) return false;
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - 7);
  return created.getTime() >= cutoff.getTime();
}

function bundleRowProps({ item }) {
  return {
    class: {
      "account-bundle-row--latest": isLatestBundle(item),
      "account-bundle-row--recent":
        isRecentBundle(item) && !isLatestBundle(item),
    },
  };
}

function bundleStats(item) {
  return [
    {
      icon: icons.assets.download,
      label: "Downloads",
      value: item.downloads_count ?? 0,
    },
    {
      icon: icons.assets.articles,
      label: "Writeups",
      value: item.ai_articles_count ?? 0,
    },
    {
      icon: icons.categories.results,
      label: "Results",
      value: item.game_results_in_renders_count ?? 0,
    },
    {
      icon: icons.categories.upcoming,
      label: "Upcoming",
      value: item.upcoming_games_in_renders_count ?? 0,
    },
    {
      icon: icons.ui.grades,
      label: "Grades",
      value: item.grades_in_renders_count ?? 0,
    },
  ];
}

function renderLink(renderId) {
  const accountId = route.params.accountid;
  const sport = String(getAccountSport.value ?? "").toLowerCase();
  return `/${accountId}/${sport}/${renderId}`;
}

function onBundleRowClick(_event, { item }) {
  router.push(renderLink(item.id));
}
</script>

<style scoped>
.account-bundles-section {
  scroll-margin-top: 16px;
}

.account-bundles-card {
  overflow: hidden;
}

.account-bundles-toolbar {
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}

.account-bundles-search {
  max-width: 100%;
  width: 100%;
}

@media (min-width: 600px) {
  .account-bundles-search {
    max-width: 280px;
  }
}

.grouping-asset-table :deep(.v-table) {
  background: transparent;
}

.account-bundles-table :deep(tbody tr) {
  cursor: pointer;
}

.account-bundles-table :deep(tbody tr.account-bundle-row--latest) {
  background-color: rgba(var(--v-theme-accent), 0.14) !important;
}

.account-bundles-table :deep(tbody tr.account-bundle-row--recent) {
  background-color: rgba(var(--v-theme-accent), 0.042) !important;
}

.account-bundles-table :deep(.v-chip),
.account-bundle-tile :deep(.v-chip) {
  margin: 0 !important;
}

.account-bundle-tile {
  text-decoration: none;
}

.account-bundle-month-row td {
  background-color: rgba(var(--v-theme-on-surface), 0.04);
}

.account-bundle-month-toggle {
  background: transparent;
  border: 0;
  color: inherit;
  cursor: pointer;
  text-align: left;
}

.account-bundle-month-toggle:focus-visible {
  outline: 2px solid rgb(var(--v-theme-accent));
  outline-offset: -2px;
}

.status-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.table-date-stack {
  display: flex;
  flex-direction: column;
}


.status-dot--top {
  /* Sits level with the first line of the date (text-body-1 line height is 1.5rem). */
  margin-top: 8px;
}

.status-dot--success {
  background-color: rgb(var(--v-theme-success));
}

.status-dot--idle {
  background-color: rgba(var(--v-theme-on-surface), 0.35);
}

.account-bundle-tile.account-bundle-tile--latest {
  background-color: rgba(var(--v-theme-accent), 0.14) !important;
  border-color: rgba(var(--v-theme-accent), 0.55);
}

.account-bundle-tile.account-bundle-tile--recent {
  background-color: rgba(var(--v-theme-accent), 0.042) !important;
  border-color: rgba(var(--v-theme-accent), 0.2);
}
</style>
