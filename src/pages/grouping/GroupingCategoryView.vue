<template>
  <v-row class="mx-0 grouping-category-page" align="start">
    <v-col cols="12" class="pb-0">
      <HeaderSection />
      <v-divider v-show="!showPageLoading" class="my-4" />
    </v-col>
  </v-row>
  <AssetTableByType />
</template>

<script setup>
import { useRoute } from "vue-router";
import { onMounted, ref, watch } from "vue";
import { useGroupingPageLoading } from "@/pages/grouping/composables/useGroupingPageLoading";
import HeaderSection from "@/pages/grouping/components/HeaderSection.vue";
import AssetTableByType from "@/pages/grouping/components/AssetTableByType.vue";
import { useAccountData } from "@/pages/account/composables/useAccountData";
import { fetchFixturaRenderById } from "@/store/renders/actions";
import { useRendersStore } from "@/store/renders";

const { showPageLoading } = useGroupingPageLoading();

// Initialize composables
const { fetchAccountById } = useAccountData();
const { fetchGroupingDetails } = useRendersStore();

// Get route parameters
const route = useRoute();
const renderId = ref(Number(route.params.renderid));
const accountId = ref(Number(route.params.accountid));
const groupingCategory = ref(
  decodeURIComponent(String(route.params.groupingcategory))
);

// Function to fetch data based on route parameters
async function fetchData() {
  await fetchAccountById(accountId.value);
  await fetchFixturaRenderById(accountId.value, renderId.value);
  await fetchGroupingDetails(
    accountId.value,
    renderId.value,
    groupingCategory.value
  );
}

// Fetch data on component mount
onMounted(() => {
  fetchData();
});

// Watch for route changes and refetch data
watch(
  () => route.params,
  (newParams) => {
    accountId.value = Number(newParams.accountid);
    renderId.value = Number(newParams.renderid);
    groupingCategory.value = decodeURIComponent(
      String(newParams.groupingcategory)
    );
    fetchData(); // Refetch data when route changes
  }
);
</script>
