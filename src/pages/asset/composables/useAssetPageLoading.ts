import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { useRendersStore } from "@/store/renders";

const assetRequestPending = ref(true);
let assetRequestSeq = 0;

/** True while AssetView is fetching the composition for the current route. */
export function useAssetPageLoading() {
  assetRequestPending.value = true;
  const renderStore = useRendersStore();
  const { error } = storeToRefs(renderStore);

  const showPageLoading = computed(() => assetRequestPending.value);

  function beginAssetPageLoad() {
    assetRequestPending.value = true;
    assetRequestSeq += 1;
    return assetRequestSeq;
  }

  function endAssetPageLoad(requestId: number) {
    if (requestId !== assetRequestSeq) return;
    assetRequestPending.value = false;
  }

  function isCurrentAssetPageLoad(requestId: number) {
    return requestId === assetRequestSeq;
  }

  return {
    error,
    showPageLoading,
    beginAssetPageLoad,
    endAssetPageLoad,
    isCurrentAssetPageLoad,
  };
}
