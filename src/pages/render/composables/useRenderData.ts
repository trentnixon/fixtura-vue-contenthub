import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import { useRendersStore } from "@/store/renders";
import { storeToRefs } from "pinia";
import {
  packHasBundleErrors,
  sumGroupingCategoryField,
} from "@/pages/render/composables/useRenderPackBreakdown";

export function useRenderData() {
  const renderStore = useRendersStore();
  const {
    loading,
    error,
    getRenderTableData,
    renderMetrics,
    getRenderDate,
    getRenderTime,
    getProcessing,
    getComplete,
    getRerenderRequested,
  } = storeToRefs(renderStore);

  // Logic for the render table data
  // State for search input
  const search = ref("");
  const route = useRoute();

  // Prepare the data for the table
  const categoryItems = computed(() => {
    const tableData = getRenderTableData.value;

    return Object.entries(tableData || {}).map(([category, data]) => ({
      category, // The category name, like "Senior"
      downloadCount: data.downloads || 0,
      articleCount: data.aiWriteups || 0,
      hasBundleErrors: data.hasErrors === true,
      link: getCategoryLink(category), // Generate the link
    }));
  });

  // Filter the data based on search input, then list categories A–Z.
  const filteredCategoryItems = computed(() => {
    const query = search.value.toLowerCase();
    return categoryItems.value
      .filter((item) => item.category.toLowerCase().includes(query))
      .sort((a, b) =>
        a.category.localeCompare(b.category, undefined, {
          sensitivity: "base",
          numeric: true,
        })
      );
  });

  // Function to generate the link to the category's page
  function getCategoryLink(category: string) {
    const accountId = Number(route.params.accountid); // Replace with dynamic value if needed
    const sport = route.params.sport; // Replace with dynamic value if needed
    const renderId = Number(route.params.renderid); // Replace with dynamic value if needed

    // Encode the category and replace forward slashes with %2F
    const encodedCategory = encodeURIComponent(category.toLowerCase()).replace(
      /\//g,
      "%2F"
    );

    return `/${accountId}/${sport}/${renderId}/${encodedCategory}`;
  }

  // Function to determine chip color based on count
  function getAssetCountColor(count: number) {
    if (count > 100) return "red";
    else if (count > 50) return "orange";
    else return "green";
  }

  const packBreakdown = computed(() => {
    const summary = renderMetrics.value?.summary;
    const categories = getRenderTableData.value;
    return {
      downloads: summary?.totalDownloads ?? 0,
      videos: sumGroupingCategoryField(categories, "videos"),
      images: sumGroupingCategoryField(categories, "images"),
      aiWriteups: summary?.totalAiArticles ?? 0,
      hasErrors: packHasBundleErrors(summary?.totalErrors),
    };
  });

  return {
    loading,
    error,
    search,
    categoryItems,
    filteredCategoryItems,
    renderMetrics,
    packBreakdown,
    getCategoryLink,
    getAssetCountColor,
    getRenderDate,
    getRenderTime,
    getProcessing,
    getComplete,
    getRerenderRequested,
  };
}
