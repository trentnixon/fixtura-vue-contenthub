import { ref } from "vue";

export type AssetCopyStatus = "idle" | "loading" | "done";

const copyRequest = ref(0);
const copyStatus = ref<AssetCopyStatus>("idle");
const canCopyArticle = ref(false);

export function useAssetCopyRequest() {
  function requestCopy() {
    copyRequest.value += 1;
  }

  return { copyRequest, copyStatus, canCopyArticle, requestCopy };
}
