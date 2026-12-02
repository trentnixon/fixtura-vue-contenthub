import {
  packHasBundleErrors,
  sumGroupingCategoryField,
} from "@/pages/render/composables/useRenderPackBreakdown";

describe("useRenderPackBreakdown", () => {
  describe("sumGroupingCategoryField", () => {
    it("returns 0 when categories are missing", () => {
      expect(sumGroupingCategoryField(undefined, "videos")).toBe(0);
    });

    it("sums videos and images across categories", () => {
      const categories = {
        Senior: {
          downloads: 10,
          videos: 3,
          images: 2,
          aiWriteups: 1,
          hasErrors: false,
          results: 0,
          upcoming: 0,
        },
        Junior: {
          downloads: 5,
          videos: 1,
          images: 4,
          aiWriteups: 0,
          hasErrors: true,
          results: 0,
          upcoming: 0,
        },
      };
      expect(sumGroupingCategoryField(categories, "videos")).toBe(4);
      expect(sumGroupingCategoryField(categories, "images")).toBe(6);
    });
  });

  describe("packHasBundleErrors", () => {
    it("treats positive error totals as unhealthy", () => {
      expect(packHasBundleErrors(0)).toBe(false);
      expect(packHasBundleErrors(2)).toBe(true);
    });
  });
});