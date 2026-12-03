<template>
  <AssetSection :title="title">
    <template #actions>
      <CustomChip
        label="Please contact Fixtura Support"
        :value="false"
        type="boolean"
        size="small"
      />
    </template>

    <div class="d-flex justify-start align-center pa-4">
      <v-icon color="error" class="mr-4">mdi-video-off</v-icon>
      <div class="text-body">Asset has Failed the Second Render</div>
    </div>
  </AssetSection>
</template>

<script setup>
import AssetSection from "@/pages/asset/components/AssetSection.vue";
import CustomChip from "@/components/primitives/chips/CustomChip.vue";

defineProps({
  title: {
    type: String,
    default: "Video",
  },
});
</script>
