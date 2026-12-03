<template>
  <div>
    <v-divider v-if="leadingDivider" class="my-3" />
    <div class="text-caption text-medium-emphasis px-1 mb-2">Downloads &amp; tools</div>
    <div class="d-flex flex-column ga-2">
      <v-btn
        block
        variant="outlined"
        color="primary"
        class="text-none"
        :disabled="!canDownloadImages"
        :loading="isBulkDownloading"
        @click="downloadAllImages"
      >
        Download All Images
      </v-btn>
      <template v-if="canEdit">
        <v-divider class="my-1" />
        <v-btn
          block
          variant="flat"
          color="success"
          class="text-none"
          @click="navigateToEdit"
        >
          Edit {{ assetLabel }}
        </v-btn>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { toPascalCaseCompositionId } from "@/constants/cricketAssetBundleSections";
import { useGlobalComposable } from "@/utils/useGlobalComposable";
import { useImageDownloads } from "@/pages/asset/composables/useImageDownloads";
import { useAssetDownloadAnalytics } from "@/pages/asset/composables/useAssetDownloadAnalytics";

const props = defineProps({
  imageAsset: {
    type: Object,
    default: null,
  },
  leadingDivider: {
    type: Boolean,
    default: true,
  },
});

const route = useRoute();
const router = useRouter();
const { isBulkDownloading, handleBulkDownload } = useImageDownloads();
const { buildDownloadContext } = useAssetDownloadAnalytics();
const { getDisplayName } = useGlobalComposable();

const imageUrls = computed(() =>
  Array.isArray(props.imageAsset?.downloads)
    ? props.imageAsset.downloads.filter(Boolean)
    : []
);

const canDownloadImages = computed(
  () => imageUrls.value.length > 0 && !isBulkDownloading.value
);

const pascalAsset = computed(() =>
  toPascalCaseCompositionId(String(route.params.asset || ""))
);

const assetLabel = computed(() => getDisplayName(pascalAsset.value));

const canEdit = computed(
  () =>
    pascalAsset.value !== "CricketRoster" &&
    pascalAsset.value !== "CricketResultSingle" &&
    pascalAsset.value !== "CricketBattingPerformances" &&
    pascalAsset.value !== "CricketBowlingPerformances"
);

function downloadAllImages() {
  if (!props.imageAsset || imageUrls.value.length === 0) return;
  const context = buildDownloadContext(props.imageAsset, "image");
  handleBulkDownload(imageUrls.value, context);
}

function navigateToEdit() {
  router.push({
    name: "processEdit",
    query: {
      accountid: route.params.accountid,
      sport: route.params.sport,
      renderid: route.params.renderid,
      groupingcategory: route.params.groupingcategory,
      asset: route.params.asset,
    },
  });
}
</script>
