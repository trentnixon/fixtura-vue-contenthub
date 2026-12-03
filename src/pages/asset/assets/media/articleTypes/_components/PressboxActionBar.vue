<template>
  <div class="pressbox-action-bar mt-6" role="group" aria-label="Article actions">
    <v-divider class="mb-4" />

    <div v-if="isLocked" class="d-flex align-center">
      <v-icon color="warning" size="small">mdi-lock</v-icon>
      <span class="text-caption ml-2">{{ PRESSBOX_COPY.locked.label }}</span>
    </div>

    <div v-else class="d-flex align-center flex-wrap ga-3">
      <div class="d-flex align-center flex-wrap ga-2" role="group" aria-label="Generate">
        <v-tooltip :text="rewriteTooltip" :disabled="!rewriteTooltip" location="top">
          <template v-slot:activator="{ props: tooltipProps }">
            <span v-bind="tooltipProps" class="d-inline-flex">
              <v-btn
                variant="outlined"
                color="primary"
                class="text-none"
                :loading="isPending"
                :disabled="rewriteDisabled"
                @click="emit('request')"
              >
                {{ buttonText }}
              </v-btn>
            </span>
          </template>
        </v-tooltip>
      </div>

      <template v-if="showAdditionalButtons">
        <v-divider vertical class="mx-1 align-self-stretch" />

        <div class="d-flex align-center flex-wrap ga-2" role="group" aria-label="Content and edit">
          <v-tooltip v-if="hasContext" location="top">
            <template v-slot:activator="{ props: tooltipProps }">
              <v-chip v-bind="tooltipProps" color="orange" size="small" variant="tonal">
                <v-icon start size="x-small">mdi-check-circle</v-icon>
                Context
              </v-chip>
            </template>
            <span>{{ PRESSBOX_COPY.context.addedTooltip }}</span>
          </v-tooltip>

          <v-btn
            variant="outlined"
            color="success"
            class="text-none"
            :loading="isPending"
            :disabled="isPending"
            @click="emit('add-context')"
          >
            Add Context
          </v-btn>

          <v-btn
            v-if="showEditFixtures"
            variant="outlined"
            color="success"
            class="text-none"
            :loading="isPending"
            :disabled="isPending"
            @click="emit('edit-fixtures')"
          >
            Edit Fixtures
          </v-btn>
        </div>
      </template>
    </div>

    <p v-if="errorMessage" class="text-error text-body-2 mt-3 mb-0">
      {{ errorMessage }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { PRESSBOX_COPY } from "@/constants/pressboxCopy";

withDefaults(
  defineProps<{
    buttonText: string;
    rewriteTooltip?: string;
    rewriteDisabled?: boolean;
    isPending?: boolean;
    isLocked?: boolean;
    showAdditionalButtons?: boolean;
    hasContext?: boolean;
    showEditFixtures?: boolean;
    errorMessage?: string;
  }>(),
  {
    rewriteTooltip: "",
    rewriteDisabled: false,
    isPending: false,
    isLocked: false,
    showAdditionalButtons: false,
    hasContext: false,
    showEditFixtures: false,
    errorMessage: "",
  }
);

const emit = defineEmits<{
  (e: "request"): void;
  (e: "add-context"): void;
  (e: "edit-fixtures"): void;
}>();
</script>
