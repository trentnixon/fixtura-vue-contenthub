<template>
  <v-row
    v-if="showPageLoading"
    class="mx-0 grouping-page-loading"
    align="start"
    aria-busy="true"
  >
    <v-col cols="12" md="3" lg="3" class="d-none d-md-block">
      <v-skeleton-loader
        class="rounded-md border grouping-page-loading-rail"
        type="list-item@3, divider, list-item@4, divider, button"
      />
    </v-col>
    <v-col cols="12" md="9" lg="9">
      <v-skeleton-loader
        class="rounded-md border"
        type="heading, table-row-divider@4"
      />
    </v-col>
  </v-row>

  <template v-else>
    <v-row class="mx-0" align="start">
      <v-col cols="12" md="3" lg="3" class="d-none d-md-block">
        <v-sheet class="grouping-sections-rail pa-3" rounded="md" border>
          <nav
            v-if="assetSections.length > 0"
            role="navigation"
            aria-label="Bundle sections"
            class="grouping-rail-nav"
            @keydown="onRailNavKeydown"
          >
            <v-list density="compact" nav class="py-0 bg-transparent">
              <v-list-item
                v-for="section in assetSections"
                :key="`rail-${section.id}`"
                :active="activeSectionId === section.id"
                :title="section.title"
                :subtitle="formatSectionNavSubtitle(section)"
                class="grouping-rail-nav-item"
                rounded="sm"
                @click="scrollToSection(section.id, { focusAfterScroll: true })"
              />
            </v-list>
          </nav>
          <v-divider class="my-3" />
          <CategoryDownloadsStats variant="rail" />
          <v-divider class="my-3" />
          <div class="px-3 pb-2">
            <div class="text-caption text-medium-emphasis mb-2">Density</div>
            <v-btn-toggle
              v-model="tableDensity"
              mandatory
              density="compact"
              divided
              color="primary"
              class="grouping-density-toggle w-100"
            >
              <v-btn
                value="comfortable"
                size="small"
                aria-label="Comfortable table density"
              >
                <v-icon :icon="icons.ui.table" size="small" />
                <v-tooltip activator="parent" location="bottom"
                  >Comfortable</v-tooltip
                >
              </v-btn>
              <v-btn
                value="compact"
                size="small"
                aria-label="Compact table density"
              >
                <v-icon icon="mdi-table-row-height" size="small" />
                <v-tooltip activator="parent" location="bottom"
                  >Compact</v-tooltip
                >
              </v-btn>
            </v-btn-toggle>
          </div>
        </v-sheet>
      </v-col>

      <v-col cols="12" md="9" lg="9">
        <v-row v-if="!mdAndUp" class="mx-0">
          <v-col
            class="d-flex flex-wrap justify-end align-center ga-2 py-0"
            cols="12"
          >
            <v-btn
              id="grouping-mobile-sections-trigger"
              variant="tonal"
              color="primary"
              size="small"
              aria-haspopup="dialog"
              :aria-expanded="mobileNavSheet"
              @click="mobileNavSheet = true"
            >
              Sections &amp; density
            </v-btn>
          </v-col>
        </v-row>

        <div
          v-if="!mdAndUp && assetSections.length > 0"
          class="d-flex flex-wrap ga-2 mb-3"
        >
          <v-chip
            v-for="section in assetSections"
            :key="`nav-mobile-${section.id}`"
            :color="activeSectionId === section.id ? 'primary' : undefined"
            :variant="activeSectionId === section.id ? 'flat' : 'tonal'"
            size="small"
            @click="onMobileSectionJump(section.id)"
          >
            {{ section.title }}
          </v-chip>
        </div>

        <v-alert
          v-if="showEmptyState"
          type="info"
          variant="tonal"
          class="mt-2"
          :text="emptyStateMessage"
        />

        <template v-else>
          <v-alert
            v-if="showPartialBundleCallout"
            type="info"
            variant="tonal"
            density="compact"
            class="mt-2 mb-4"
            :text="partialBundleCalloutMessage"
          />

          <section
            v-for="(section, sectionIndex) in assetSections"
            :id="sectionAnchorId(section.id)"
            :key="section.id"
            class="grouping-bundle-section"
            :class="sectionIndex === 0 ? 'mt-1' : 'mt-6'"
            :aria-label="section.title"
          >
            <div class="py-2 d-flex align-center justify-space-between">
              <div class="d-flex align-center ga-2 min-width-0">
                <v-icon
                  :icon="getBundleSectionIcon(section.id)"
                  color="accent"
                  size="small"
                />
                <span class="text-subtitle-2 text-truncate">{{
                  section.title
                }}</span>
              </div>
              <v-btn
                :icon="
                  isSectionExpanded(section.id)
                    ? icons.chevronUp
                    : icons.chevronDown
                "
                variant="text"
                size="small"
                :aria-label="
                  isSectionExpanded(section.id)
                    ? `Collapse ${section.title}`
                    : `Expand ${section.title}`
                "
                @click="toggleSectionExpanded(section.id)"
              />
            </div>

            <v-expand-transition>
              <div v-show="isSectionExpanded(section.id)">
                <v-card
                  class="pa-0 elevation-0 bg-surface rounded-md border grouping-section-card"
                  variant="flat"
                >
                  <v-data-table
                    :headers="tableColumns"
                    :items="section.items"
                    class="grouping-asset-table mx-auto"
                    color="cardNeutral"
                    variant="flat"
                    rounded="0"
                    hide-default-header
                    hide-default-footer
                    :density="tableDensity === 'compact' ? 'compact' : 'default'"
                    :row-props="getAssetRowProps"
                    @click:row="onAssetRowClick"
                  >
                      <template v-slot:[`item.type`]="{ item }">
                        <div class="d-flex align-center">
                          <v-icon :icon="getIcon(item.type)" class="mr-2" />
                          <span class="mr-2">{{
                            getDisplayName(toPascalCase(item.type))
                          }}</span>
                          <v-chip
                            v-if="isHubNewAsset(item.type)"
                            color="red"
                            size="x-small"
                            variant="tonal"
                          >
                            New
                          </v-chip>
                        </div>
                      </template>

                      <template
                        v-if="showStatColumns && mdAndUp"
                        v-slot:[`item.downloads`]="{ item }"
                      >
                        <CustomChip
                          :color="getAssetCountColor(item.downloadCount)"
                          :label="`${item.downloadCount} Downloads`"
                          :icon="icons.assets.download"
                          size="small"
                        />
                      </template>

                      <template
                        v-if="showStatColumns && mdAndUp"
                        v-slot:[`item.aiArticles`]="{ item }"
                      >
                        <CustomChip
                          :color="getAssetCountColor(item.articleCount)"
                          :label="`${item.articleCount} Articles`"
                          :icon="icons.assets.file"
                          size="small"
                        />
                      </template>

                      <template v-slot:[`item.link`]="{ item }">
                        <IconButton
                          :to="item.link"
                          color="accent"
                          :icon="icons.navigation.internalLink"
                          :size="tableRowActionSize"
                          variant="tonal"
                        />
                      </template>
                  </v-data-table>
                </v-card>
              </div>
            </v-expand-transition>
          </section>
        </template>

        <div v-if="!mdAndUp" class="mt-6 mb-4">
          <v-sheet class="pa-3" rounded="md" border>
            <CategoryDownloadsStats variant="rail" />
          </v-sheet>
        </div>
      </v-col>
    </v-row>

    <v-bottom-sheet v-if="!mdAndUp" v-model="mobileNavSheet">
      <v-sheet class="pa-4 pb-6">
        <nav
          v-if="assetSections.length > 0"
          role="navigation"
          aria-label="Bundle sections"
          @keydown="onMobileSheetNavKeydown"
        >
          <div id="grouping-mobile-nav-title" class="text-subtitle-2 mb-3">
            Jump to section
          </div>
          <v-list density="compact" nav class="py-0 bg-transparent">
            <v-list-item
              v-for="section in assetSections"
              :key="`sheet-${section.id}`"
              :active="activeSectionId === section.id"
              :title="section.title"
              :subtitle="formatSectionNavSubtitle(section)"
              rounded="sm"
              @click="onMobileSectionJump(section.id)"
            />
          </v-list>
        </nav>
        <v-alert
          v-else
          type="info"
          variant="tonal"
          density="compact"
          class="mb-3"
          :text="emptyStateMessage"
        />
        <v-divider class="my-3" />
        <div class="text-caption text-medium-emphasis mb-2">Density</div>
        <v-btn-toggle
          v-model="tableDensity"
          mandatory
          density="compact"
          divided
          color="primary"
          class="grouping-density-toggle w-100"
        >
          <v-btn
            value="comfortable"
            size="small"
            aria-label="Comfortable table density"
          >
            Comfortable
          </v-btn>
          <v-btn value="compact" size="small" aria-label="Compact table density">
            Compact
          </v-btn>
        </v-btn-toggle>
      </v-sheet>
    </v-bottom-sheet>
  </template>
</template>

<script setup>
import { ref, computed, watch, inject, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import CustomChip from "@/components/primitives/chips/CustomChip.vue";
import IconButton from "@/components/primitives/buttons/IconButton.vue";
import CategoryDownloadsStats from "@/pages/grouping/components/CategoryDownloadsStats.vue";
import { useRenderGroupingData } from "@/pages/grouping/composables/useRenderGroupingData";
import { useGroupingPageLoading } from "@/pages/grouping/composables/useGroupingPageLoading";
import { useGroupingAssetSectionsUi } from "@/pages/grouping/composables/useGroupingAssetSectionsUi";
import { useDisplay } from "vuetify";
import { useAccountData } from "@/pages/account/composables/useAccountData";
import { useGlobalComposable } from "@/utils/useGlobalComposable";
import {
  buildCricketBundleSectionRows,
  isHubNewAsset,
  toPascalCaseCompositionId,
} from "@/constants/cricketAssetBundleSections";

const icons = inject("icons");
const { mdAndUp } = useDisplay();
const { getAccountType } = useAccountData();
const { getAssetsByType } = useRenderGroupingData();
const { showPageLoading } = useGroupingPageLoading();
const route = useRoute();
const router = useRouter();

const mobileNavSheet = ref(false);

const groupingCategory = ref(
  decodeURIComponent(String(route.params.groupingcategory))
);

const assetSections = computed(() =>
  buildCricketBundleSectionRows(getAssetsByType.value, getCategoryLink, {
    includeTeamRoster: getAccountType.value === 1,
  })
);

const totalAssetTypes = computed(() =>
  assetSections.value.reduce((sum, section) => sum + section.items.length, 0)
);

const showEmptyState = computed(
  () => !showPageLoading.value && totalAssetTypes.value === 0
);

const showPartialBundleCallout = computed(
  () =>
    !showPageLoading.value &&
    !showEmptyState.value &&
    assetSections.value.length === 1
);

const partialBundleCalloutMessage = computed(() => {
  const section = assetSections.value[0];
  if (!section) return "";
  return `Only ${section.title.toLowerCase()} in this bundle.`;
});

function formatGroupingLabel(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "This category";
  return trimmed
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

const emptyStateMessage = computed(
  () =>
    `No assets for ${formatGroupingLabel(groupingCategory.value)} in this render.`
);

const sectionIds = computed(() => assetSections.value.map((s) => s.id));

const {
  tableDensity,
  activeSectionId,
  showStatColumns,
  isSectionExpanded,
  toggleSectionExpanded,
  scrollToSection,
  handleSectionNavKeydown,
  sectionAnchorId,
} = useGroupingAssetSectionsUi(sectionIds);

function onRailNavKeydown(event) {
  handleSectionNavKeydown(event, sectionIds.value, (sectionId) =>
    scrollToSection(sectionId, { focusAfterScroll: true })
  );
}

function onMobileSheetNavKeydown(event) {
  handleSectionNavKeydown(event, sectionIds.value, onMobileSectionJump);
}

async function onMobileSectionJump(sectionId) {
  mobileNavSheet.value = false;
  await nextTick();
  scrollToSection(sectionId, { focusAfterScroll: true });
}

const tableRowActionSize = computed(() =>
  tableDensity.value === "compact" ? "x-small" : "small"
);

const tableColumns = computed(() => {
  const typeCol = { key: "type", sortable: false, align: "start" };
  const linkCol = { key: "link", sortable: false, align: "end" };
  if (mdAndUp.value && showStatColumns.value) {
    return [
      typeCol,
      { key: "downloads", sortable: false, align: "center" },
      { key: "aiArticles", sortable: false, align: "center" },
      linkCol,
    ];
  }
  return [typeCol, linkCol];
});

function openAssetLink(link, event) {
  if (!link) return;
  if (event?.metaKey || event?.ctrlKey) {
    window.open(router.resolve(link).href, "_blank", "noopener");
    return;
  }
  router.push(link);
}

function onAssetRowClick(event, { item }) {
  // The row's own link button handles its click; avoid a double navigation.
  if (event?.target?.closest?.("a, button")) return;
  openAssetLink(item?.link, event);
}

function getAssetRowProps({ item }) {
  return {
    class: "grouping-asset-row",
    tabindex: 0,
    role: "link",
    onKeydown: (event) => {
      if (event.target !== event.currentTarget) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openAssetLink(item?.link, event);
      }
    },
  };
}

function getCategoryLink(type) {
  const accountId = Number(route.params.accountid);
  const sport = route.params.sport;
  const renderId = Number(route.params.renderid);
  const encodedGroupingCategory = encodeURIComponent(
    groupingCategory.value
  ).replace(/\//g, "%2F");

  return `/${accountId}/${sport}/${renderId}/${encodedGroupingCategory}/${toPascalCaseCompositionId(
    type
  )}`;
}

const { getDisplayName } = useGlobalComposable();

function toPascalCase(str) {
  return toPascalCaseCompositionId(str);
}

function getAssetCountColor(count) {
  if (count > 100) return "red";
  if (count > 50) return "orange";
  return "green";
}

function formatSectionNavSubtitle(section) {
  const count = section.items.length;
  return count === 1 ? "1 asset type" : `${count} asset types`;
}

function getBundleSectionIcon(sectionId) {
  const iconMap = {
    results: icons.categories.results,
    statusNumbers: icons.ui.grades,
    upcoming: icons.categories.upcoming,
    other: icons.folder,
  };
  return iconMap[sectionId] || icons.file;
}

function getIcon(type) {
  const normalized = toPascalCaseCompositionId(type);
  const iconMap = {
    CricketResults: icons.categories.results,
    CricketResultsLite: icons.categories.results,
    CricketLadder: icons.categories.ladder,
    CricketTop5Bowling: icons.categories.bowling,
    CricketTop5Batting: icons.categories.batting,
    CricketTeamOfTheWeek: icons.categories.results,
    CricketBattingPerformances: icons.categories.batting,
    CricketBowlingPerformances: icons.categories.bowling,
    CricketUpcoming: icons.categories.upcoming,
    CricketResultSingle: icons.categories.singleResult,
    CricketRoster: icons.categories.roster,
  };
  return iconMap[normalized] || icons.file;
}

watch(
  () => route.params,
  (newParams) => {
    groupingCategory.value = decodeURIComponent(
      String(newParams.groupingcategory)
    );
  }
);
</script>

<style scoped>
.grouping-sections-rail {
  position: sticky;
  top: 80px;
  align-self: flex-start;
  z-index: 1;
  width: 100%;
  max-height: calc(100vh - 96px);
  overflow-y: auto;
  background: rgb(var(--v-theme-surface));
}

.grouping-sections-rail :deep(.grouping-rail-nav-item) {
  padding-block: 8px;
  padding-inline: 12px;
}

.grouping-bundle-section {
  scroll-margin-top: 16px;
}

.grouping-density-toggle :deep(.v-btn) {
  flex: 1 1 0;
  min-width: 0;
}

.grouping-section-card {
  overflow: hidden;
}

.grouping-asset-table :deep(.v-table) {
  background: transparent;
}

.grouping-asset-table :deep(tr.grouping-asset-row) {
  cursor: pointer;
}

.grouping-asset-table :deep(tr.grouping-asset-row > td) {
  transition: background-color 0.18s ease;
}

.grouping-asset-table :deep(tr.grouping-asset-row:hover > td),
.grouping-asset-table :deep(tr.grouping-asset-row:focus-visible > td) {
  background: rgba(var(--v-theme-on-surface), 0.05);
}

.grouping-asset-table :deep(tr.grouping-asset-row .v-btn) {
  transition:
    transform 0.18s ease,
    background-color 0.18s ease;
}

.grouping-asset-table :deep(tr.grouping-asset-row:hover .v-btn),
.grouping-asset-table :deep(tr.grouping-asset-row:focus-visible .v-btn) {
  transform: translateX(3px);
}

@media (prefers-reduced-motion: reduce) {
  .grouping-asset-table :deep(tr.grouping-asset-row > td),
  .grouping-asset-table :deep(tr.grouping-asset-row .v-btn) {
    transition: none;
  }

  .grouping-asset-table :deep(tr.grouping-asset-row:hover .v-btn),
  .grouping-asset-table :deep(tr.grouping-asset-row:focus-visible .v-btn) {
    transform: none;
  }
}

.grouping-asset-table :deep(tr.grouping-asset-row:focus-visible) {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}
</style>