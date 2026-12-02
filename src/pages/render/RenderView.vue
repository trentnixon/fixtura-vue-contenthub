<template>
  <v-container fluid class="pa-0 render-overview-page">
    <v-row class="mx-0" align="start">
      <v-col cols="12" class="pb-0">
        <HeaderSection />
        <v-divider v-show="!showPageLoading" class="my-4" />
      </v-col>
    </v-row>

    <v-row
      v-if="showPageLoading"
      class="mx-0 render-page-loading"
      align="start"
      aria-busy="true"
    >
      <v-col cols="12" md="3" class="d-none d-md-block">
        <v-skeleton-loader
          class="rounded-md border"
          type="list-item@4, divider, list-item, divider, button"
        />
      </v-col>
      <v-col cols="12" md="9">
        <v-skeleton-loader
          class="rounded-md border"
          type="heading, table-row-divider@5"
        />
      </v-col>
    </v-row>

    <template v-else>
      <v-row class="mx-0" align="start">
        <v-col cols="12" md="3" lg="3" class="d-none d-md-block">
          <v-sheet class="render-overview-rail pa-2" rounded="md" border>
            <RenderDownloadsStats variant="rail" />
          </v-sheet>
        </v-col>

        <v-col cols="12" md="9" lg="9">
          <v-row v-if="!mdAndUp" class="mx-0 mb-2">
            <v-col cols="12" class="py-0">
              <RenderDownloadsStats variant="strip" />
            </v-col>
          </v-row>

          <CategorySection />
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useDisplay } from "vuetify";
import HeaderSection from "@/pages/render/components/HeaderSection.vue";
import CategorySection from "@/pages/render/components/CategorySection.vue";
import RenderDownloadsStats from "@/pages/render/components/RenderDownloadsStats.vue";
import { useAccountData } from "@/pages/account/composables/useAccountData";
import { fetchFixturaRenderById } from "@/store/renders/actions";
import { useRenderPageLoading } from "@/pages/render/composables/useRenderPageLoading";

const { mdAndUp } = useDisplay();
const { showPageLoading } = useRenderPageLoading();
const { fetchAccountById } = useAccountData();

const route = useRoute();
const renderId = ref(Number(route.params.renderid));
const accountId = ref(Number(route.params.accountid));

let renderFetchSeq = 0;

async function fetchData() {
  const seq = ++renderFetchSeq;
  const aid = accountId.value;
  const rid = renderId.value;
  await fetchAccountById(aid);
  if (seq !== renderFetchSeq) return;
  await fetchFixturaRenderById(aid, rid);
}

onMounted(() => {
  fetchData();
});

watch(
  () => route.params,
  (newParams) => {
    accountId.value = Number(newParams.accountid);
    renderId.value = Number(newParams.renderid);
    fetchData();
  }
);
</script>

<style scoped>
.render-overview-rail {
  position: sticky;
  top: 12px;
}
</style>