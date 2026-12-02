<template>
  <div v-if="!showPageLoading" class="render-rerender-actions">
    <v-alert
      v-if="getRerenderRequested"
      type="success"
      variant="tonal"
      density="compact"
      :class="layout === 'rail' ? 'mb-0' : 'mb-3'"
    >
      <template #prepend>
        <v-icon icon="mdi-check-circle" />
      </template>
      <span class="font-weight-medium">Rerender requested</span>
      <span
        v-if="layout !== 'rail'"
        class="text-caption ms-2 text-medium-emphasis"
      >
        We have received your request for this pack and will review it shortly.
      </span>
      <p v-else class="text-caption mb-0 mt-1 text-medium-emphasis">
        We will review your request for this pack shortly.
      </p>
    </v-alert>

    <PrimaryButton
      v-else
      label="Request a Rerender"
      color="primary"
      size="small"
      class="w-100"
      @click="openRerenderDialog"
    />

    <RequestRerenderDialog
      v-model="showRerenderDialog"
      title="Request a rerender for this pack"
      :context-summary="contextSummary"
      :selected-rerender-reason="selectedRerenderReason"
      :user-email="userEmail"
      :additional-notes="additionalNotes"
      :email-error="emailError"
      :is-form-valid="isFormValid"
      :is-submitting="isSubmitting"
      :submit-error="submitError"
      :show-success-message="showSuccessMessage"
      @update:selected-rerender-reason="selectedRerenderReason = $event"
      @update:user-email="userEmail = $event"
      @update:additional-notes="additionalNotes = $event"
      @cancel="onDialogClose"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import PrimaryButton from "@/components/primitives/buttons/PrimaryButton.vue";
import RequestRerenderDialog from "@/pages/grouping/components/RequestRerenderDialog.vue";
import { useRenderData } from "@/pages/render/composables/useRenderData";
import { useRenderPageLoading } from "@/pages/render/composables/useRenderPageLoading";
import { usePackRerenderRequest } from "@/pages/grouping/composables/usePackRerenderRequest";
import { fetchFixturaRenderById } from "@/store/renders/actions";

defineProps({
  layout: {
    type: String,
    default: "inline",
    validator: (value) => value === "rail" || value === "inline",
  },
});

const route = useRoute();
const { getRerenderRequested, getRenderDate } = useRenderData();
const { showPageLoading } = useRenderPageLoading();

const accountId = ref(Number(route.params.accountid));
const renderId = ref(Number(route.params.renderid));
const sport = ref(String(route.params.sport || ""));

const {
  showRerenderDialog,
  selectedRerenderReason,
  showSuccessMessage,
  userEmail,
  additionalNotes,
  isSubmitting,
  submitError,
  emailError,
  isFormValid,
  openRerenderDialog,
  closeRerenderDialog,
  confirmRerender,
} = usePackRerenderRequest();

const contextSummary = computed(() => {
  const date = getRenderDate.value?.trim();
  const parts = [`This request is for the full pack in render #${renderId.value}.`];
  if (sport.value) parts.push(`Sport: ${sport.value}.`);
  if (date) parts.push(`Render date: ${date}.`);
  return parts.join(" ");
});

async function refetchAfterRerender() {
  await fetchFixturaRenderById(accountId.value, renderId.value, false);
}

async function onConfirm() {
  const ok = await confirmRerender({
    accountId: accountId.value,
    renderId: renderId.value,
    sport: sport.value,
    renderDate: getRenderDate.value?.trim(),
  });
  if (ok) {
    await refetchAfterRerender();
  }
}

function onDialogClose() {
  closeRerenderDialog();
}

watch(
  () => route.params,
  (newParams) => {
    accountId.value = Number(newParams.accountid);
    renderId.value = Number(newParams.renderid);
    sport.value = String(newParams.sport || "");
  }
);
</script>