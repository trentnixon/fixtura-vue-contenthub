import { ref } from "vue";

const activeVideoUrl = ref("");

export function useAssetVideoSelection() {
  return { activeVideoUrl };
}
