<template>
  <div class="pa-4 text-body" :id="copyID">
    <!-- Article View (default) -->
    <div>
      <!-- Confirmation Dialog -->
      <PressboxConfirmationModal
        v-model="showConfirmationDialog"
        :title="buttonText"
        :subhead="confirmationCopy.subhead"
        :description="confirmationCopy.description"
        :confirm-label="buttonText"
        :persistent="isPending"
        :loading="isPending"
        :disabled="isPending"
        @confirm="confirmAndRequest"
      />

      <!-- Context Dialog -->
      <ContextDialog
        v-model="showContextDialog"
        v-model:contextText="contextText"
        :hasContext="hasContext"
        :isSaving="isSavingContext"
        :error="contextError"
        :success="contextSuccess"
        :maxLength="CONTEXT_MAX_LENGTH"
        :charCount="contextCharCount"
        :charRemaining="contextCharRemaining"
        :charCountClass="contextCharCountClass"
        :isValid="isContextValid"
        :cancelLabel="cancelButtonLabel"
        @save="handleSaveContext"
        @delete="handleDeleteContext"
        @close="closeContextDialog"
      />

      <!-- Article Display -->
      <!-- Legacy check happens first in Top5Display, regardless of article content -->
      <Top5Display
        :articleStatus="articleStatus"
        :formattedArticles="formattedArticles"
        :isRequesting="isPending"
        :isLocked="isLocked"
        :is-polling-timed-out="isPollingTimedOut"
        :is-checking-status="isCheckingStatus"
        :detail-message="requestError || undefined"
        :isLegacy="isLegacy"
        :headline-text="displayCopy.headline"
        :subhead-text="displayCopy.subhead"
        :description-text="displayCopy.description"
        @request-writeup="showConfirmationDialog = true"
        @check-status="void checkGenerationStatus()"
        @keep-waiting="keepWaitingForGeneration()"
      />
      <PressboxActionBar
        :button-text="buttonText"
        :rewrite-tooltip="rewriteDisabledTooltip"
        :rewrite-disabled="isPending || (articlePhase === 'articleWritten' && !canRequestReview)"
        :is-pending="isPending"
        :is-locked="isLocked"
        :show-additional-buttons="showAdditionalButtons"
        :has-context="hasContext"
        :error-message="requestError && articleStatus !== 'failed' && !isPollingTimedOut ? requestError : ''"
        @request="showConfirmationDialog = true"
        @add-context="onAddContext"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import PressboxActionBar from "./_components/PressboxActionBar.vue";
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useArticleFeedback } from "@/composables/aiArticles/useArticleFeedback";
import { useArticleStatus } from "@/composables/aiArticles/useArticleStatus";
import { useArticleGenerationLifecycle } from "@/composables/aiArticles/useArticleGenerationLifecycle";
import { useArticleTriggerFlow } from "@/composables/aiArticles/useArticleTriggerFlow";
import {
  getPressboxButtonText,
  getTop5EmptyStateCopy,
  PRESSBOX_COPY,
  resolvePressboxConfirmationCopy,
} from "@/constants/pressboxCopy";
import { FlattenedArticle } from "@/types/ArticleTypes";
import { useTop5Formatting } from "./_composables/useTop5Formatting";
import { useArticleContext } from "./_composables/useArticleContext";
import PressboxConfirmationModal from "./_components/PressboxConfirmationModal.vue";
import ContextDialog from "./_components/ContextDialog.vue";
import Top5Display from "./_components/Top5Display.vue";

// Define the props
const props = defineProps<{
  articles: FlattenedArticle[];
  copyID?: string;
  accountId?: number;
  renderId?: number;
}>();

const route = useRoute();
const assetType = computed(() => String(route.params.asset || ""));

// Initialize Top5 formatting composable
const articlesRef = computed(() => props.articles);
const { formattedArticles, copyArticle: copyArticleFromComposable } =
  useTop5Formatting(articlesRef);

// Match Top5Display: a CMS article row alone is not a completed writeup.
const hasValidContent = computed(() => {
  return formattedArticles.value.some(
    (article) => article.topScorers && article.topScorers.length > 0
  );
});

// Display helpers
const accountIdDisplay = computed<number | null>(() => {
  const first = props.articles?.[0];
  if (
    first &&
    typeof (first as FlattenedArticle & { accountId?: number }).accountId ===
      "number"
  ) {
    const accountId = (first as FlattenedArticle & { accountId?: number })
      .accountId;
    return accountId ?? null;
  }
  const fromRoute = Number(route.params.accountid);
  return Number.isFinite(fromRoute) ? fromRoute : null;
});

const renderIdDisplay = computed<number | null>(() => {
  const fromRoute = Number(route.params.renderid);
  return Number.isFinite(fromRoute) ? fromRoute : null;
});

// copyArticle is now provided by useTop5Formatting composable
const copyArticle = copyArticleFromComposable;

// Expose the copyArticle method to the parent
defineExpose({
  copyArticle,
});

// Initialize composables
const { feedbackCount, isLocked, updateFeedback } = useArticleFeedback();
const { articleStatus, articlePhase, isLegacy } = useArticleStatus(
  hasValidContent,
  feedbackCount,
  articlesRef
);

const resolvedArticleId = computed<number | null>(() => {
  const first = props.articles?.[0];
  return first?.id ?? null;
});

const {
  showContextDialog,
  contextText,
  isSavingContext,
  contextError,
  contextSuccess,
  hasContext,
  CONTEXT_MAX_LENGTH,
  contextCharCount,
  contextCharRemaining,
  isContextValid,
  contextCharCountClass,
  cancelButtonLabel,
  onAddContext,
  fetchExistingContext,
  closeContextDialog,
  handleSaveContext,
  handleDeleteContext,
} = useArticleContext(
  () => accountIdDisplay.value,
  () => renderIdDisplay.value,
  () => resolvedArticleId.value
);

const isPending = ref(false);
const showConfirmationDialog = ref(false);
const requestError = ref("");

const {
  isPollingTimedOut,
  isCheckingStatus,
  startGenerationPolling,
  checkGenerationStatus,
  keepWaitingForGeneration,
} = useArticleGenerationLifecycle({
  accountId: () => accountIdDisplay.value,
  renderId: () => renderIdDisplay.value,
  articleId: () => resolvedArticleId.value,
  articleStatus,
  isPending,
  updateFeedback,
  requestError,
  onMountComplete: fetchExistingContext,
});

const { canRequestReview, rewriteDisabledTooltip, executeArticleTrigger } =
  useArticleTriggerFlow({
    accountId: () => accountIdDisplay.value,
    renderId: () => renderIdDisplay.value,
    articleId: () => resolvedArticleId.value,
    articlePhase,
    articleStatus,
    hasContext,
    isLocked,
    isPending,
    updateFeedback,
    requestError,
    startGenerationPolling,
    refreshContextState: fetchExistingContext,
  });

const buttonText = computed(() =>
  getPressboxButtonText(articlePhase.value, articleStatus.value)
);

const displayCopy = computed(() => getTop5EmptyStateCopy(assetType.value));

const confirmationCopy = computed(() =>
  resolvePressboxConfirmationCopy("top5", articlePhase.value, assetType.value)
);

const showAdditionalButtons = computed(() => {
  return !isLocked.value && hasValidContent.value;
});

function confirmAndRequest() {
  showConfirmationDialog.value = false;
  void executeArticleTrigger();
}
</script>
