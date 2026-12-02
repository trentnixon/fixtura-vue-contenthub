import { computed, ref, type Ref } from "vue";
import { useAccountData } from "@/pages/account/composables/useAccountData";

/**
 * Owns the account overview fetch and derives page loading/error state.
 * Mirrors useRenderPageLoading: never sits on a skeleton once a fetch has settled.
 */
export function useAccountPageLoading(accountId: Ref<number>) {
  const { fetchAccountById, loading, error, accountDetails } = useAccountData();

  /** True once the latest fetch has resolved (success or failure). */
  const settled = ref(false);
  let fetchSeq = 0;

  const isAccountForRoute = computed(
    () => accountDetails.value?.id === accountId.value
  );

  const showPageLoading = computed(() => {
    if (loading.value) return true;
    if (isAccountForRoute.value) return false;
    return !settled.value && !error.value;
  });

  const pageError = computed<string | null>(() => {
    if (showPageLoading.value) return null;
    if (error.value) return error.value;
    if (!isAccountForRoute.value) {
      return "We couldn’t load this account. Try again or return to the Fixtura home.";
    }
    return null;
  });

  async function load(id: number) {
    const seq = ++fetchSeq;
    settled.value = false;
    await fetchAccountById(id);
    if (seq === fetchSeq) settled.value = true;
  }

  return { load, showPageLoading, pageError };
}
