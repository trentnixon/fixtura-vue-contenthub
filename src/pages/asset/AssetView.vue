<template>
  <v-container fluid class="pa-0 asset-page">
    <v-row class="mx-0" align="start">
      <v-col cols="12" class="pb-0">
        <HeaderSection />
        <v-divider v-show="!showPageLoading" class="my-4" />
      </v-col>
    </v-row>

    <v-row v-if="showPageLoading" class="mx-0" align="start" aria-busy="true">
      <v-col cols="12" md="3" class="d-none d-md-block">
        <v-skeleton-loader class="rounded-md border" type="list-item@3" />
      </v-col>
      <v-col cols="12" md="9">
        <v-skeleton-loader class="rounded-md border" type="image, article" />
      </v-col>
    </v-row>

    <AssetController v-else-if="!error" />
  </v-container>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import HeaderSection from "@/pages/asset/components/HeaderSection.vue";
import AssetController from "@/pages/asset/components/AssetController.vue";
import { useRendersStore } from "@/store/renders";
import { clearSelectedFixturaAsset } from "@/store/renders/actions";
import { useAccountData } from "@/pages/account/composables/useAccountData";
import { useAssetPageLoading } from "@/pages/asset/composables/useAssetPageLoading";

const {
  showPageLoading,
  beginAssetPageLoad,
  endAssetPageLoad,
  isCurrentAssetPageLoad,
} = useAssetPageLoading();
const rendersStore = useRendersStore();
const { error } = storeToRefs(rendersStore);
const { fetchAccountById } = useAccountData();

const route = useRoute();
const accountId = ref(Number(route.params.accountid));
const renderId = ref(Number(route.params.renderid));
const groupingCategory = ref(
  decodeURIComponent(String(route.params.groupingcategory || ""))
);
const assetType = ref(String(route.params.asset || ""));

async function fetchData() {
  const requestId = beginAssetPageLoad();
  const aid = accountId.value;
  const rid = renderId.value;
  const category = groupingCategory.value;
  const asset = assetType.value;

  clearSelectedFixturaAsset();

  try {
    await fetchAccountById(aid);
    if (!isCurrentAssetPageLoad(requestId)) return;
    await rendersStore.fetchFixturaRenderById(aid, rid);
    if (!isCurrentAssetPageLoad(requestId)) return;
    await rendersStore.fetchGroupingDetails(aid, rid, category);
    if (!isCurrentAssetPageLoad(requestId)) return;
    await rendersStore.fetchAssetsByRenderAction(aid, rid, category, asset);
  } finally {
    endAssetPageLoad(requestId);
  }
}

onMounted(() => {
  fetchData();
});

watch(
  () => route.params,
  (newParams) => {
    accountId.value = Number(newParams.accountid);
    renderId.value = Number(newParams.renderid);
    groupingCategory.value = decodeURIComponent(
      String(newParams.groupingcategory || "")
    );
    assetType.value = String(newParams.asset || "");
    fetchData();
  }
);
</script>
