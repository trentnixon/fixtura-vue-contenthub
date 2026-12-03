import { computed, unref, type MaybeRef } from "vue";

interface Asset {
  hasBeenProcessed: boolean;
  hasError: boolean;
  forceRerender: boolean;
}

export function useAssetState(asset: MaybeRef<Asset | null | undefined>) {
  const assetState = computed(() => {
    const current = unref(asset);
    if (!current) return "unknown";

    if (current.hasError && current.forceRerender) {
      return "rerenderFailed";
    } else if (!current.hasBeenProcessed && current.forceRerender) {
      return "rerendering";
    } else if (current.hasError && !current.forceRerender) {
      return "initialError";
    } else if (current.hasBeenProcessed && !current.hasError) {
      return "processed";
    } else if (!current.hasBeenProcessed && !current.hasError) {
      return "unprocessed";
    }
    return "unknown";
  });

  return {
    assetState,
  };
}
