<template>
  <AssetSection title="">
    <template v-if="asset.editTrigger" #actions>
      <PrimaryButton
        color="success"
        label="Apply Edits"
        @click="handleRerender"
        :loading="isPolling"
        :disabled="isPolling"
        size="small"
      />
    </template>

    <div class="asset-video-stage">
      <div class="asset-video-frame" :style="frameStyle">
        <div v-if="isPolling" class="asset-video-skeleton" />
        <video
          v-else
          controls
          playsinline
          preload="metadata"
          :src="videoUrl"
          @loadedmetadata="onLoadedMetadata"
        />
      </div>

      <div
        v-if="videoUrlsList.length > 1"
        class="d-flex align-center justify-center ga-2"
      >
        <v-btn
          size="small"
          variant="text"
          :disabled="activeIndex === 0"
          @click="showPrevious"
        >
          Previous
        </v-btn>
        <span class="text-body-2">
          {{ activeIndex + 1 }} of {{ videoUrlsList.length }}
        </span>
        <v-btn
          size="small"
          variant="text"
          :disabled="activeIndex >= videoUrlsList.length - 1"
          @click="showNext"
        >
          Next
        </v-btn>
      </div>
    </div>
  </AssetSection>
</template>

<script setup>
import { computed, onUnmounted, ref, watch } from "vue";
import AssetSection from "@/pages/asset/components/AssetSection.vue";
import { useAssetVideoSelection } from "@/pages/asset/composables/useAssetVideoSelection";
import { useAssetRerender } from "@/pages/asset/assets/errors/composables/useRerender";
import PrimaryButton from "@/components/primitives/buttons/PrimaryButton.vue";

// Define component props
const props = defineProps({
  videoUrls: {
    type: Array,
    required: true,
    default: () => [],
  },
  asset: {
    type: Object,
    required: true,
  },
});

const mediaVersion = ref(0);
const activeIndex = ref(0);
const videoAspect = ref("9 / 16");

const videoUrlsList = computed(() => {
  const source = props.videoUrls;
  if (Array.isArray(source)) {
    return source.map((item) => String(item || "")).filter(Boolean);
  }
  if (typeof source === "string" && source) return [source];
  return [];
});

const activeSource = computed(
  () => videoUrlsList.value[activeIndex.value] || videoUrlsList.value[0] || ""
);

const { activeVideoUrl } = useAssetVideoSelection();
watch(
  activeSource,
  (url) => {
    activeVideoUrl.value = url;
  },
  { immediate: true }
);
onUnmounted(() => {
  activeVideoUrl.value = "";
});

const videoUrl = computed(() => {
  const source = activeSource.value;
  if (!source || !mediaVersion.value) return source;
  const joiner = source.includes("?") ? "&" : "?";
  return `${source}${joiner}v=${mediaVersion.value}`;
});

const frameStyle = computed(() => ({
  "--video-aspect": videoAspect.value,
}));

function onLoadedMetadata(event) {
  const element = event?.target;
  const width = element?.videoWidth;
  const height = element?.videoHeight;
  if (width > 0 && height > 0) {
    videoAspect.value = `${width} / ${height}`;
  }
}

function showPrevious() {
  if (activeIndex.value > 0) activeIndex.value -= 1;
}

function showNext() {
  if (activeIndex.value < videoUrlsList.value.length - 1) {
    activeIndex.value += 1;
  }
}

watch(videoUrlsList, () => {
  activeIndex.value = 0;
  videoAspect.value = "9 / 16";
});

watch(activeIndex, () => {
  videoAspect.value = "9 / 16";
});
// Composable handling rerender logic. isPolling belongs to this video only.
const { triggerRerender, isPolling } = useAssetRerender();

const handleRerender = async () => {
  const finished = await triggerRerender(props.asset);
  if (finished) mediaVersion.value += 1;
};
</script>

<style scoped>
.asset-video-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.asset-video-frame {
  width: min(100%, calc(520px * (var(--video-aspect))));
  max-width: 100%;
  max-height: 520px;
  aspect-ratio: var(--video-aspect);
  overflow: hidden;
  border-radius: 8px;
  background: rgba(var(--v-theme-on-surface), 0.04);
}

.asset-video-frame video,
.asset-video-skeleton {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.asset-video-skeleton {
  background: rgba(var(--v-theme-on-surface), 0.08);
}
</style>
