import { computed } from "vue";
import { useRenderGroupingData } from "@/pages/grouping/composables/useRenderGroupingData";

/** True until grouping details match the current route category. */
export function useGroupingPageLoading() {
  const { loading, isGroupingForCurrentRoute } = useRenderGroupingData();

  const showPageLoading = computed(
    () => loading.value || !isGroupingForCurrentRoute.value
  );

  return {
    loading,
    isGroupingForCurrentRoute,
    showPageLoading,
  };
}