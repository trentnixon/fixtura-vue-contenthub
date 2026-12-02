<template>
  <template v-if="groupingCategory">
    <v-menu
      v-model="isMenuOpen"
      close-on-content-click
      transition="slide-y-transition"
    >
      <template v-slot:activator="{ props }">
        <v-btn class="mr-2" v-bind="props" variant="tonal" color="primary"
          ><span v-if="$vuetify.display.smAndDown">Assets</span>
          <span v-else
            >{{
              groupingCategory.length > 20
                ? groupingCategory.slice(0, 20) + "[...]"
                : groupingCategory
            }}
            Assets</span
          ></v-btn
        >
      </template>

      <v-list>
        <template v-for="section in assetSections" :key="section.id">
          <v-list-subheader class="px-4 py-2">{{ section.title }}</v-list-subheader>
          <v-list-item
            v-for="asset in section.items"
            :key="asset.type"
            @click="navigateToAsset(asset.type)"
            :active="isActiveAssetType(asset.type)"
          >
            <v-list-item-title class="d-flex align-center">
              <span class="mr-2">{{
                getDisplayName(toPascalCase(asset.type))
              }}</span>
              <v-chip
                v-if="isHubNewAsset(asset.type)"
                color="red"
                size="x-small"
                variant="tonal"
              >
                New
              </v-chip>
            </v-list-item-title>
          </v-list-item>
        </template>
      </v-list>
    </v-menu>
  </template>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useRenderGroupingData } from "@/pages/grouping/composables/useRenderGroupingData";
import { useGlobalComposable } from "@/utils/useGlobalComposable";
import {
  buildCricketBundleSectionRows,
  isHubNewAsset,
  toPascalCaseCompositionId,
} from "@/constants/cricketAssetBundleSections";
import { useAccountData } from "@/pages/account/composables/useAccountData";

const router = useRouter();
const route = useRoute();

const accountId = ref(Number(route.params.accountid));
const renderId = ref(Number(route.params.renderid));
const sport = ref(route.params.sport);
const groupingCategory = ref(
  decodeURIComponent(String(route.params.groupingcategory || ""))
);
const assetType = ref(route.params.asset);

const isMenuOpen = ref(false);
const { getAssetsByType } = useRenderGroupingData();
const { getDisplayName } = useGlobalComposable();
const { getAccountType } = useAccountData();

const assetSections = computed(() =>
  buildCricketBundleSectionRows(getAssetsByType.value, getCategoryLink, {
    includeTeamRoster: getAccountType.value === 1,
  })
);

const isActiveAssetType = computed(() => (type) => {
  return type.toLowerCase() === assetType.value?.toLowerCase();
});

function getCategoryLink(type) {
  return `/${accountId.value}/${sport.value}/${renderId.value}/${
    groupingCategory.value
  }/${toPascalCaseCompositionId(type)}`;
}

function navigateToAsset(type) {
  isMenuOpen.value = false;
  const encodedCategory = encodeURIComponent(groupingCategory.value).replace(
    /\//g,
    "%2F"
  );

  router.push(
    `/${accountId.value}/${sport.value}/${renderId.value}/${encodedCategory}/${toPascalCaseCompositionId(
      type
    )}`
  );
}

function toPascalCase(str) {
  return toPascalCaseCompositionId(str);
}

watch(
  () => route.params,
  (newParams) => {
    accountId.value = Number(newParams.accountid);
    renderId.value = Number(newParams.renderid);
    sport.value = newParams.sport;
    groupingCategory.value = decodeURIComponent(
      String(newParams.groupingcategory || "")
    );
    assetType.value = newParams.asset;
  },
  { deep: true }
);
</script>