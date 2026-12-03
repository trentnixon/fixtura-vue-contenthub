<template>
  <v-row class="mx-0" align="start">
    <v-col cols="12" md="3" class="d-none d-md-block">
      <v-sheet class="asset-type-rail pa-3" rounded="md" border>
        <h2 class="text-subtitle-1 font-weight-bold px-1 mb-2">{{ assetTitle }}</h2>
        <nav aria-label="Asset types">
          <v-list density="compact" nav class="py-0 bg-transparent">
            <v-list-item
              v-for="tab in availableTabs"
              :key="tab.value"
              :active="activeTab === tab.value"
              rounded="sm"
              @click="activeTab = tab.value"
            >
              <v-list-item-title class="d-flex align-center ga-2">
                {{ tab.label }}
                <v-chip
                  v-if="tab.isNew"
                  color="red"
                  size="x-small"
                  variant="tonal"
                >
                  New
                </v-chip>
              </v-list-item-title>
            </v-list-item>
          </v-list>
        </nav>
        <AssetRailActions
          :image-asset="imageAsset"
        />
      </v-sheet>
    </v-col>

    <v-col cols="12" md="9">
      <div v-if="!mdAndUp" class="d-flex flex-wrap ga-2 mb-3">
        <v-chip
          v-for="tab in availableTabs"
          :key="`mobile-${tab.value}`"
          :color="activeTab === tab.value ? 'primary' : undefined"
          :variant="activeTab === tab.value ? 'flat' : 'tonal'"
          size="small"
          @click="activeTab = tab.value"
        >
          {{ tab.label }}
          <span v-if="tab.isNew" class="ml-1 text-caption">New</span>
        </v-chip>
      </div>
      <v-sheet v-if="!mdAndUp" class="pa-2 mb-3" rounded="md" border>
        <AssetRailActions
          :leading-divider="false"
          :image-asset="imageAsset"
        />
      </v-sheet>

      <div v-show="activeTab === 'video'">
        <AssetStateRenderer
          v-if="videoAsset"
          :asset="videoAsset"
          :state="videoState"
        />
      </div>
      <div v-show="activeTab === 'images'">
        <AssetStateRenderer
          v-if="imageAsset"
          :asset="imageAsset"
          :state="galleryState"
        />
      </div>
      <div v-if="showPressBox" v-show="activeTab === 'pressBox'">
        <AssetDisplayArticle
          v-if="formattedArticles.length > 0"
          :articles="formattedArticles"
        />
      </div>
      <div v-show="activeTab === 'data'">
        <AssetDataPanel
          :formatted-assets="formattedAssets"
          :formatted-articles="formattedArticles"
        />
      </div>
    </v-col>
  </v-row>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useDisplay } from "vuetify";
import { useRoute } from "vue-router";
import { toPascalCaseCompositionId } from "@/constants/cricketAssetBundleSections";
import { useGlobalComposable } from "@/utils/useGlobalComposable";
import AssetDisplayArticle from "./media/AssetDisplayArticle.vue";
import AssetDataPanel from "./media/AssetDataPanel.vue";
import { useAssetState } from "../composables/useAssetState";
import AssetStateRenderer from "./AssetState/AssetStateRenderer.vue";
import AssetRailActions from "@/pages/asset/components/AssetRailActions.vue";
import { PRESSBOX_COPY } from "@/constants/pressboxCopy";

const props = defineProps({
  formattedAssets: {
    type: Array,
    required: true,
  },
  formattedArticles: {
    type: Array,
    required: true,
  },
});

const { mdAndUp } = useDisplay();

const route = useRoute();
const { getDisplayName } = useGlobalComposable();
const pascalAsset = computed(() =>
  toPascalCaseCompositionId(String(route.params.asset || ""))
);

const assetTitle = computed(() => getDisplayName(pascalAsset.value));

// Single results have no Press Box; the article is display-only elsewhere.
const showPressBox = computed(
  () =>
    props.formattedArticles.length > 0 &&
    pascalAsset.value !== "CricketResultSingle"
);

const videoAsset = computed(() =>
  props.formattedAssets.find((asset) => asset.category === "VIDEO")
);

const imageAsset = computed(() =>
  props.formattedAssets.find((asset) => asset.category === "IMAGE")
);

const imageCount = computed(() => imageAsset.value?.downloads?.length ?? 0);

// Mirrors AssetDisplayArticle: articles may arrive nested for some asset types
const articleCount = computed(() => {
  const first = props.formattedArticles[0];
  return Array.isArray(first) ? first.length : props.formattedArticles.length;
});

const { assetState: videoState } = useAssetState(videoAsset);
const { assetState: galleryState } = useAssetState(imageAsset);

const availableTabs = computed(() =>
  [
    {
      value: "video",
      label: "Video",
      condition: Boolean(videoAsset.value),
    },
    {
      value: "images",
      label: imageCount.value > 1 ? `Images (${imageCount.value})` : "Images",
      condition: Boolean(imageAsset.value),
    },
    {
      value: "pressBox",
      label:
        articleCount.value > 1
          ? `${PRESSBOX_COPY.panel.tabLabel} (${articleCount.value})`
          : PRESSBOX_COPY.panel.tabLabel,
      condition: showPressBox.value,
    },
    {
      value: "data",
      label: "Data",
      isNew: true,
      // Hidden for now; the AssetDataPanel stays in place for later.
      condition: false,
    },
  ].filter((tab) => tab.condition)
);

const activeTab = ref("");

watch(
  availableTabs,
  (tabs) => {
    const stillVisible = tabs.some((tab) => tab.value === activeTab.value);
    if (!stillVisible) {
      activeTab.value = tabs[0]?.value || "";
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.asset-type-rail {
  position: sticky;
  top: 80px;
  align-self: flex-start;
  z-index: 1;
  width: 100%;
  max-height: calc(100vh - 96px);
  overflow-y: auto;
  background: rgb(var(--v-theme-surface));
}
</style>
