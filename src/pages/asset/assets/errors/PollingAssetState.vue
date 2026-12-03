<template>
  <AssetSection :title="sectionTitle">
    <template #actions>
      <CustomChip
        label="Processing Asset"
        :value="isPolling"
        type="boolean"
        size="small"
      />
    </template>

    <v-skeleton-loader color="surface" type="card" />
  </AssetSection>
</template>

<script setup>
import { computed, onMounted } from "vue";

import AssetSection from "@/pages/asset/components/AssetSection.vue";
import CustomChip from "@/components/primitives/chips/CustomChip.vue";
import { useAssetRerender } from "./composables/useRerender.ts";

const props = defineProps({
  asset: {
    type: Object,
    required: true,
  },
  title: {
    type: String,
    default: "",
  },
});

const sectionTitle = computed(() => {
  if (props.title) return props.title;
  return props.asset?.category === "IMAGE" ? "Images" : "Video";
});

const { oneTimePollDownloadStatus, isPolling } = useAssetRerender();

onMounted(() => {
  oneTimePollDownloadStatus(props.asset.id);
});
</script>
