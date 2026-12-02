<template>
  <v-sheet
    class="account-hero-card rounded-md pa-3 mb-0"
    elevation="0"
    tag="header"
  >
    <template v-if="showPageLoading">
      <v-skeleton-loader type="text" class="mb-2" />
      <span class="sr-only">Loading account overview…</span>
    </template>

    <template v-else>
      <div
        class="account-hero d-flex flex-wrap align-center justify-space-between ga-3"
      >
        <div class="d-flex align-center ga-3 min-width-0">
          <v-avatar v-if="logoUrl" size="40" rounded="md">
            <v-img :alt="accountName" :src="logoUrl" />
          </v-avatar>
          <div class="min-width-0">
            <h1 class="text-title text-truncate mb-0">{{ accountName }}</h1>
            <p class="text-body-2 text-medium-emphasis mb-0">
              {{ accountTypeLabel }}
            </p>
          </div>
        </div>

        <CustomChip
          :label="schedulerLabel"
          :value="schedulerIdle"
          type="boolean"
          size="small"
          class="account-scheduler-chip"
        />
      </div>
    </template>
  </v-sheet>
</template>

<script setup>
import { computed } from "vue";
import CustomChip from "@/components/primitives/chips/CustomChip.vue";
import { useAccountData } from "@/pages/account/composables/useAccountData";

defineProps({
  showPageLoading: {
    type: Boolean,
    default: false,
  },
});

const {
  getAccountName,
  getAccountType,
  getOrganizationDetails,
  isSchedulerQueued,
  isSchedulerRendering,
} = useAccountData();

const accountName = computed(() => getAccountName.value || "Account");

const accountTypeLabel = computed(() =>
  getAccountType.value === 1 ? "Club" : "Association"
);

const logoUrl = computed(() => getOrganizationDetails.value?.ParentLogo || "");

const schedulerIdle = computed(
  () => !isSchedulerRendering.value && !isSchedulerQueued.value
);

const schedulerLabel = computed(() =>
  schedulerIdle.value ? "Scheduler Idle" : "Scheduler Processing"
);
</script>

<style scoped>
.account-hero-card {
  background-color: rgba(var(--v-theme-accent), 0.05);
}

.account-hero :deep(.v-chip) {
  margin: 0 !important;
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
