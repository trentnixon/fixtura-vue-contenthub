<template>
  <v-container fluid class="pa-0 account-overview-page">
    <v-row class="mx-0" align="start">
      <v-col cols="12" class="pb-0">
        <HeaderSection :show-page-loading="showPageLoading" />
        <v-divider v-show="!showPageLoading" class="my-4" />
      </v-col>
    </v-row>

    <v-row
      v-if="showPageLoading"
      class="mx-0 account-page-loading"
      align="start"
      aria-busy="true"
    >
      <v-col cols="12" md="3" class="d-none d-md-block">
        <v-skeleton-loader
          class="rounded-md border"
          type="list-item@4, divider, list-item@4"
        />
      </v-col>
      <v-col cols="12" md="9">
        <v-skeleton-loader
          class="rounded-md border"
          type="heading, table-row-divider@5"
        />
      </v-col>
    </v-row>

    <ErrorMessage v-else-if="pageError" :message="pageError" />

    <template v-else>
      <v-row class="mx-0" align="start">
        <v-col cols="12" md="3" lg="3" class="d-none d-md-block">
          <v-sheet class="account-overview-rail pa-2" rounded="md" border>
            <AccountStatsRail />
          </v-sheet>
        </v-col>

        <v-col cols="12" md="9" lg="9">
          <v-row v-if="!mdAndUp" class="mx-0 mb-2">
            <v-col cols="12" class="py-0">
              <v-sheet class="pa-2" rounded="md" border>
                <AccountStatsRail />
              </v-sheet>
            </v-col>
          </v-row>

          <RendersTable />
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useDisplay } from "vuetify";
import ErrorMessage from "@/components/UI/ErrorMessage.vue";
import HeaderSection from "@/pages/account/components/HeaderSection.vue";
import AccountStatsRail from "@/pages/account/components/AccountStatsRail.vue";
import RendersTable from "@/pages/account/components/RendersTable.vue";
import { useAccountPageLoading } from "@/pages/account/composables/useAccountPageLoading";

const { mdAndUp } = useDisplay();
const route = useRoute();
const accountId = ref(Number(route.params.accountid));

const { load, showPageLoading, pageError } = useAccountPageLoading(accountId);

onMounted(() => {
  load(accountId.value);
});

// Same parent route component is reused when only the account id changes.
watch(
  () => route.params.accountid,
  (newId) => {
    accountId.value = Number(newId);
    load(accountId.value);
  }
);
</script>

<style scoped>
.account-overview-rail {
  position: sticky;
  top: 12px;
}
</style>
