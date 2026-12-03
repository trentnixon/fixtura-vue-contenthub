<template>
  <AssetSection>
    <div v-if="articlesArray.length > 0 && isLegacy">
      <div class="text-center pa-8">
        <v-icon color="warning" size="64" class="mb-6">mdi-alert</v-icon>
        <p class="text-h6 font-weight-bold mb-3">
          {{ PRESSBOX_COPY.legacy.title }}
        </p>
        <p class="article-body mb-4">{{ PRESSBOX_COPY.legacy.body }}</p>
      </div>
    </div>

    <div v-else-if="articlesArray.length > 0 && !isLegacy">
      <component
        :is="assetComponent"
        :articles="articlesArray"
        :copyID="copyId"
        ref="articleComponent"
        :accountId="route.params.accountid"
        :renderId="route.params.renderid"
      />
    </div>

    <v-alert v-else type="info" variant="tonal" class="mb-0">
      {{ PRESSBOX_COPY.panel.disabled }}
    </v-alert>
  </AssetSection>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";

import AssetSection from "@/pages/asset/components/AssetSection.vue";
import { useAssetCopyRequest } from "@/pages/asset/composables/useAssetCopyRequest";
/* Import additional article components as needed */
import Top5Listicle from "./articleTypes/Top5Listicle.vue";
import LadderSummary from "./articleTypes/LadderSummary.vue";
import UpcomingFixtures from "./articleTypes/UpcomingFixtures.vue";
import WeekendWrapUp from "./articleTypes/WeekendWrapUp.vue";
import SingleResultArticles from "./articleTypes/SingleResultArticles.vue";
import { useRoute } from "vue-router";
import { useLegacyCheck } from "@/composables/aiArticles/useLegacyCheck";
import { PRESSBOX_COPY } from "@/constants/pressboxCopy";
import type { FlattenedArticle } from "@/types/ArticleTypes";
import { hasPlayerListContent } from "./articleTypes/_composables/extractPlayerList";

const route = useRoute();

const props = defineProps({
  articles: {
    type: Object, // Assuming articles is an object containing structured output
    required: true,
  },
});

const assetType = ref(route.params.asset);

watch(
  () => route.params.asset,
  (asset) => {
    assetType.value = asset;
  }
);
const articlesArray = computed<FlattenedArticle[]>(() => {
  if (Array.isArray(props.articles)) {
    // Handle CricketResults which might be nested array
    if (props.articles.length > 0 && Array.isArray(props.articles[0])) {
      return props.articles[0] as FlattenedArticle[];
    }
    return props.articles as FlattenedArticle[];
  }
  return [];
});

// Check if articles are legacy BEFORE routing to article type components
const { isLegacy } = useLegacyCheck(articlesArray);

// Check if there's a valid article written (has actual content, not just placeholders)
const hasValidArticle = computed(() => {
  // Must have articles and not be legacy
  if (articlesArray.value.length === 0 || isLegacy.value) {
    return false;
  }

  // Check if articles have actual content (structuredOutput with non-placeholder values)
  return articlesArray.value.some((article: any) => {
    const structuredOutput = article?.structuredOutput;
    if (!structuredOutput) return false;

    // For WeekendWrapUp (CricketResults), check results array
    if (
      assetType.value === "CricketResults" ||
      assetType.value === "CricketResultsLite"
    ) {
      const results = structuredOutput.results;
      if (!Array.isArray(results) || results.length === 0) return false;
      // Check if any result has valid content
      return results.some((result: any) => {
        const hasValidTitle =
          result.title &&
          result.title !== "No Title" &&
          result.title.trim() !== "";
        const hasValidSubtitle =
          result.subtitle &&
          result.subtitle !== "No Subtitle" &&
          result.subtitle.trim() !== "";
        const hasValidBody =
          result.article_body &&
          result.article_body !== "No Article Body" &&
          result.article_body.trim() !== "";
        return hasValidTitle && hasValidSubtitle && hasValidBody;
      });
    }

    // For Top5-family articles, check player list via shared extractor
    if (
      assetType.value === "CricketTop5Bowling" ||
      assetType.value === "CricketTop5Batting" ||
      assetType.value === "CricketTeamOfTheWeek" ||
      assetType.value === "CricketBattingPerformances" ||
      assetType.value === "CricketBowlingPerformances"
    ) {
      return hasPlayerListContent(structuredOutput);
    }

    // For UpcomingFixtures, check fixtures array
    if (assetType.value === "CricketUpcoming") {
      return (
        structuredOutput.fixtures &&
        Array.isArray(structuredOutput.fixtures) &&
        structuredOutput.fixtures.length > 0
      );
    }

    // For Ladder, check leagues array
    if (assetType.value === "CricketLadder") {
      return (
        structuredOutput.leagues &&
        Array.isArray(structuredOutput.leagues) &&
        structuredOutput.leagues.length > 0
      );
    }

    // For SingleResultArticles, check title/subtitle and article body directly
    if (assetType.value === "CricketResultSingle") {
      const hasValidTitle =
        structuredOutput.title &&
        structuredOutput.title !== "No Title" &&
        structuredOutput.title.trim() !== "";
      const hasValidSubtitle =
        structuredOutput.subtitle &&
        structuredOutput.subtitle !== "No Subtitle" &&
        structuredOutput.subtitle.trim() !== "";
      const hasValidBody =
        structuredOutput.article_body &&
        structuredOutput.article_body !== "No Article Body" &&
        structuredOutput.article_body.trim() !== "";
      return hasValidTitle && hasValidSubtitle && hasValidBody;
    }

    // Default: no valid article for unknown types
    return false;
  });
});

// Copy is requested from the sidebar rail; status and availability are shared with it
const { copyRequest, copyStatus, canCopyArticle } = useAssetCopyRequest();

// Reference to the child component
const articleComponent = ref<any>(null);

// Define the dynamic component based on the asset type
const assetComponent = computed(() => {
  switch (assetType.value) {
    case "CricketTop5Bowling":
    case "CricketTop5Batting":
    case "CricketTeamOfTheWeek":
    case "CricketBattingPerformances":
    case "CricketBowlingPerformances":
      return Top5Listicle;
    case "CricketLadder":
      return LadderSummary;
    case "CricketUpcoming":
      return UpcomingFixtures;
    case "CricketResults":
    case "CricketResultsLite":
      return WeekendWrapUp;
    case "CricketResultSingle":
      return SingleResultArticles;
    default:
      return null;
  }
});
const generateCopyID = () => {
  return `copy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};
const copyId = generateCopyID();

// Handle copy action
async function handleCopy() {
  if (
    !articleComponent.value ||
    typeof articleComponent.value.copyArticle !== "function"
  ) {
    console.warn("Copy function is not available on the child component.");
    return;
  }

  try {
    copyStatus.value = "loading";
    await articleComponent.value.copyArticle();
    copyStatus.value = "done";
    setTimeout(() => {
      copyStatus.value = "idle";
    }, 1000);
  } catch (err) {
    console.error("Failed to copy article:", err);
    copyStatus.value = "idle";
  }
}

watch(copyRequest, () => {
  handleCopy();
});

watch(
  hasValidArticle,
  (valid) => {
    canCopyArticle.value = valid;
  },
  { immediate: true }
);

onUnmounted(() => {
  canCopyArticle.value = false;
  copyStatus.value = "idle";
});
</script>
