import { computed, ref } from "vue";
import { submitRerenderRequestAction } from "@/store/renders/actions";
import { trackPackRerun } from "@/lib/analytics";

const reasonMap: Record<string, string> = {
  incorrect_data: "Incorrect Data",
  missing_fixtures: "Missing Content",
  wrong_team_info: "Incorrect Data",
  formatting_issues: "Formatting Issue",
  other: "Other",
};

export const packRerenderReasons = [
  { title: "Incorrect data or statistics", value: "incorrect_data" },
  { title: "Missing fixtures or results", value: "missing_fixtures" },
  { title: "Wrong team or player information", value: "wrong_team_info" },
  { title: "Formatting or display issues", value: "formatting_issues" },
  { title: "Other issue", value: "other" },
] as const;

export interface PackRerenderContext {
  accountId: number;
  renderId: number;
  groupingCategory?: string;
  sport?: string;
  renderDate?: string;
}

export function usePackRerenderRequest() {
  const showRerenderDialog = ref(false);
  const selectedRerenderReason = ref<string | null>(null);
  const showSuccessMessage = ref(false);
  const userEmail = ref("");
  const additionalNotes = ref("");
  const isSubmitting = ref(false);
  const submitError = ref("");

  const emailError = computed(() => {
    if (!userEmail.value) return "";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(userEmail.value)
      ? ""
      : "Please enter a valid email address";
  });

  const isFormValid = computed(
    () =>
      Boolean(selectedRerenderReason.value) &&
      userEmail.value.trim() !== "" &&
      !emailError.value
  );

  function openRerenderDialog() {
    showRerenderDialog.value = true;
  }

  function closeRerenderDialog() {
    showRerenderDialog.value = false;
    selectedRerenderReason.value = null;
    userEmail.value = "";
    additionalNotes.value = "";
    showSuccessMessage.value = false;
    submitError.value = "";
    isSubmitting.value = false;
  }

  function buildNotesWithContext(
    context: PackRerenderContext,
    userNotes: string
  ): string {
    const lines: string[] = [];
    if (context.groupingCategory) {
      lines.push(`Grouping category: ${context.groupingCategory}`);
    }
    if (context.sport) {
      lines.push(`Sport: ${context.sport}`);
    }
    if (context.renderDate) {
      lines.push(`Render date: ${context.renderDate}`);
    }
    const trimmed = userNotes.trim();
    if (trimmed) {
      lines.push("", "Member notes:", trimmed);
    }
    return lines.join("\n");
  }

  async function confirmRerender(
    context: PackRerenderContext,
    options?: { analyticsTrigger?: "pack_request" | "asset" }
  ) {
    if (!isFormValid.value) return false;

    isSubmitting.value = true;
    submitError.value = "";

    try {
      const backendReason =
        reasonMap[selectedRerenderReason.value ?? "other"] || "Other";

      const payload = {
        accountId: context.accountId,
        renderId: context.renderId,
        reason: backendReason as
          | "Incorrect Data"
          | "Missing Content"
          | "Formatting Issue"
          | "Other",
        userEmail: userEmail.value.trim(),
        additionalNotes:
          buildNotesWithContext(context, additionalNotes.value) || undefined,
        userMeta: {
          browser: navigator.userAgent,
          ...(context.groupingCategory
            ? { groupingCategory: context.groupingCategory }
            : {}),
          ...(context.sport ? { sport: context.sport } : {}),
          hubSurface: context.groupingCategory ? "grouping_category" : "render",
        },
      };

      await submitRerenderRequestAction(payload);

      trackPackRerun({
        render_id: context.renderId,
        account_id: context.accountId,
        trigger: options?.analyticsTrigger ?? "pack_request",
        reason: backendReason,
      });

      showSuccessMessage.value = true;
      return true;
    } catch (error) {
      submitError.value =
        error instanceof Error
          ? error.message
          : "Failed to submit rerender request";
      return false;
    } finally {
      isSubmitting.value = false;
    }
  }

  return {
    showRerenderDialog,
    selectedRerenderReason,
    showSuccessMessage,
    userEmail,
    additionalNotes,
    isSubmitting,
    submitError,
    emailError,
    isFormValid,
    packRerenderReasons,
    openRerenderDialog,
    closeRerenderDialog,
    confirmRerender,
  };
}