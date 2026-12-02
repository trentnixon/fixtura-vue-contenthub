import { computed } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import { useRendersStore } from "@/store/renders";

/** True until the selected render matches the current route render id. */
export function useRenderPageLoading() {
  const route = useRoute();
  const renderStore = useRendersStore();
  const { loading, selectedRender, error } = storeToRefs(renderStore);

  const renderId = computed(() => Number(route.params.renderid));

  const isRenderForCurrentRoute = computed(
    () => selectedRender.value?.id === renderId.value
  );

  const showPageLoading = computed(() => {
    if (loading.value) return true;
    if (isRenderForCurrentRoute.value) return false;
    // Fetch ended without a matching render — show error/empty, not an infinite skeleton.
    return !error.value;
  });

  return {
    loading,
    error,
    showPageLoading,
    isRenderForCurrentRoute,
  };
}