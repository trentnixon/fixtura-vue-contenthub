<template>
  <v-dialog
    :model-value="modelValue"
    max-width="520px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="text-h5">{{ title }}</v-card-title>
      <v-card-text v-if="!showSuccessMessage">
        <div
          v-if="contextSummary"
          class="request-rerender-context text-body-2 rounded-md pa-3 mb-4"
          role="note"
        >
          {{ contextSummary }}
        </div>
        <p class="mb-4">{{ introText }}</p>
        <v-select
          :model-value="selectedRerenderReason"
          :items="packRerenderReasons"
          label="Select reason"
          variant="outlined"
          :menu-props="{ maxHeight: '200' }"
          :disabled="isSubmitting"
          class="mb-4"
          @update:model-value="$emit('update:selectedRerenderReason', $event)"
        />
        <v-text-field
          :model-value="userEmail"
          label="Your Email"
          type="email"
          variant="outlined"
          :disabled="isSubmitting"
          :error-messages="emailError"
          required
          @update:model-value="$emit('update:userEmail', $event)"
        />
        <v-textarea
          :model-value="additionalNotes"
          label="Additional Notes (Optional)"
          variant="outlined"
          :disabled="isSubmitting"
          rows="3"
          class="mt-2"
          @update:model-value="$emit('update:additionalNotes', $event)"
        />
        <v-alert v-if="submitError" type="error" class="mt-4" dismissible>
          {{ submitError }}
        </v-alert>
      </v-card-text>
      <v-card-text v-else>
        <p class="mb-2">
          Your request has been sent to us. We will review it and contact you
          with a new render or clarification shortly.
        </p>
        <p class="text-right font-weight-medium">Fixtura team</p>
      </v-card-text>
      <v-card-actions v-if="!showSuccessMessage">
        <v-spacer />
        <SecondaryButton label="Cancel" @click="$emit('cancel')" />
        <PrimaryButton
          label="Confirm"
          color="primary"
          :disabled="!isFormValid || isSubmitting"
          :loading="isSubmitting"
          @click="$emit('confirm')"
        />
      </v-card-actions>
      <v-card-actions v-else>
        <v-spacer />
        <PrimaryButton label="Close" color="primary" @click="$emit('cancel')" />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import PrimaryButton from "@/components/primitives/buttons/PrimaryButton.vue";
import SecondaryButton from "@/components/primitives/buttons/SecondaryButton.vue";
import { packRerenderReasons } from "@/pages/grouping/composables/usePackRerenderRequest";

defineProps({
  modelValue: { type: Boolean, required: true },
  title: { type: String, default: "Request a Rerender" },
  introText: {
    type: String,
    default:
      "Tell us what was wrong with this bundle. Category and render details are included automatically.",
  },
  contextSummary: { type: String, default: "" },
  selectedRerenderReason: { type: [String, null], default: null },
  userEmail: { type: String, default: "" },
  additionalNotes: { type: String, default: "" },
  emailError: { type: String, default: "" },
  isFormValid: { type: Boolean, default: false },
  isSubmitting: { type: Boolean, default: false },
  submitError: { type: String, default: "" },
  showSuccessMessage: { type: Boolean, default: false },
});

defineEmits([
  "update:modelValue",
  "update:selectedRerenderReason",
  "update:userEmail",
  "update:additionalNotes",
  "cancel",
  "confirm",
]);
</script>

<style scoped>
.request-rerender-context {
  color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-accent), 0.14);
  border: 1px solid rgba(var(--v-theme-accent), 0.45);
}
</style>