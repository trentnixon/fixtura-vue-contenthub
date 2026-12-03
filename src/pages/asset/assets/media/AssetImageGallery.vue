<template>
  <AssetSection>
    <template v-if="asset.editTrigger" #actions>
      <PrimaryButton
        color="success"
        label="Apply Edits"
        @click="handleRerender"
        :loading="isPolling"
        size="small"
        :disabled="isPolling"
      />
    </template>

    <v-row v-if="imageUrls.length && isPolling">
      <v-col
        v-for="url in imageUrls"
        :key="`skeleton-${url}`"
        class="d-flex child-flex"
        v-bind="columnProps"
      >
        <v-skeleton-loader class="rounded-md" color="surface" type="image" />
      </v-col>
    </v-row>
    <v-row v-else-if="imageUrls.length">
      <v-col
        v-for="(url, index) in imageUrls"
        :key="url"
        class="d-flex child-flex"
        v-bind="columnProps"
      >
        <div class="image-tile">
          <button
            type="button"
            class="image-tile__preview"
            :aria-label="`Preview image ${index + 1}`"
            @click="viewImage(url)"
          >
            <v-img
              :src="displayUrl(url)"
              :alt="`Image ${index + 1}`"
              aspect-ratio="4/5"
              cover
              class="rounded-md"
            />
          </button>
          <v-btn
            block
            size="small"
            variant="tonal"
            class="mt-2"
            :prepend-icon="icons.assets.download"
            @click="handleImageDownload(url)"
          >
            Download
          </v-btn>
        </div>
      </v-col>
    </v-row>
    <p v-else class="text-body-2 text-medium-emphasis mb-0">No images available</p>

    <v-dialog
      v-model="isModalOpen"
      max-width="90vw"
      transition="dialog-bottom-transition"
    >
      <div class="image-preview">
        <img :src="currentImage" alt="Image preview" class="image-preview__img" />
        <div class="image-preview__actions">
          <IconButton
            size="x-small"
            color="success"
            icon="mdi-download"
            variant="elevated"
            @click="handleImageDownload(currentImage)"
          />
          <IconButton
            size="x-small"
            color="error"
            icon="mdi-close"
            variant="elevated"
            @click="isModalOpen = false"
          />
        </div>
      </div>
    </v-dialog>
  </AssetSection>
</template>

<script setup>
import { computed, inject, ref } from "vue";
import { useImageDownloads } from "../../composables/useImageDownloads.js";
import { useAssetDownloadAnalytics } from "../../composables/useAssetDownloadAnalytics";
import AssetSection from "@/pages/asset/components/AssetSection.vue";
import IconButton from "@/components/primitives/buttons/IconButton.vue";
import { useAssetRerender } from "@/pages/asset/assets/errors/composables/useRerender";
import PrimaryButton from "@/components/primitives/buttons/PrimaryButton.vue";

const props = defineProps({
  imageUrls: {
    type: Array,
    required: true,
  },
  asset: {
    type: Object,
    required: true,
  },
});

const icons = inject("icons");

const isSingleImage = computed(() => props.imageUrls.length === 1);

const columnProps = computed(() =>
  isSingleImage.value
    ? { cols: 12, sm: 6, md: 4 }
    : { cols: 6, sm: 4, md: 3 }
);

// Using the composable
const {
  isModalOpen,
  currentImage,
  downloadImage,
  viewImage,
} = useImageDownloads();
const { buildDownloadContext } = useAssetDownloadAnalytics();
const downloadContext = computed(() =>
  buildDownloadContext(props.asset, "image")
);

function handleImageDownload(url) {
  downloadImage(url, downloadContext.value);
}

const mediaVersion = ref(0);

// Composable handling rerender logic. isPolling belongs to this gallery only.
const { triggerRerender, isPolling } = useAssetRerender();

const handleRerender = async () => {
  const finished = await triggerRerender(props.asset);
  if (finished) mediaVersion.value += 1;
};

function displayUrl(url) {
  if (!mediaVersion.value) return url;
  const value = String(url);
  const joiner = value.includes("?") ? "&" : "?";
  return `${value}${joiner}v=${mediaVersion.value}`;
}
</script>

<style scoped>
.image-tile {
  width: 100%;
}

.image-tile__preview {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  cursor: zoom-in;
  border-radius: 8px;
}

.image-tile__preview:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.image-preview {
  position: relative;
  width: fit-content;
  max-width: 90vw;
  margin: 0 auto;
}

.image-preview__img {
  display: block;
  width: auto;
  height: auto;
  max-width: 90vw;
  max-height: 90vh;
  border-radius: 8px;
}

.image-preview__actions {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
}
</style>
