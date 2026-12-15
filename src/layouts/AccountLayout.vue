<template>
  <v-responsive class="border rounded">
    <v-app class="account-layout-app">
      <!-- Bind the drawer prop and listen for updates -->
      <SideNavigation :drawer="drawer" @update:drawer="drawer = $event" />
      <TopNavigation
        :drawer="drawer"
        @toggle-drawer="drawer = !drawer"
        :title="Fixtura"
      />
      <v-main class="bg-surface account-layout-main">
        <div class="account-layout-body">
          <v-container>
            <AnnouncementBanner
              :enabled="hubAnnouncementBanner.enabled"
              :title="hubAnnouncementBanner.title"
              :message="hubAnnouncementBanner.message"
            />
            <router-view />
          </v-container>
          <v-footer class="bg-default border-t-thin pa-4 mt-2">
            <div class="text-xSmall text-uppercase text-end mb-0 w-100">
              Fixtura Content Hub {{ new Date().getFullYear() }}
            </div>
          </v-footer>
        </div>
      </v-main>
    </v-app>
  </v-responsive>
</template>

<script setup>
import { ref } from "vue";
import TopNavigation from "@/components/navigation/TopNavigation.vue";
import SideNavigation from "@/components/navigation/SideNavigation.vue";
import AnnouncementBanner from "@/components/UI/AnnouncementBanner.vue";
import { hubAnnouncementBanner } from "@/constants/hubAnnouncementBanner";
import { useHubOrganizationAnalytics } from "@/pages/account/composables/useHubOrganizationAnalytics";

const Fixtura = ref("Fixtura");
const drawer = ref(true);

useHubOrganizationAnalytics();
</script>

<style scoped>
/* Short pages: stretch the main column so the footer sits on the viewport bottom.
   Tall pages: the wrap grows past 100vh and the footer follows the content. */
.account-layout-main {
  display: flex;
  flex-direction: column;
}

.account-layout-body {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 100%;
  width: 100%;
}

.account-layout-body > .v-container {
  flex: 1 1 auto;
}
</style>
