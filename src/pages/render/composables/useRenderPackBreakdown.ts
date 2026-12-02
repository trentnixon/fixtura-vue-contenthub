import type { GroupingCategoryMetrics } from "@/types/render";

export function sumGroupingCategoryField(
  categories: Record<string, GroupingCategoryMetrics> | undefined,
  field: "videos" | "images"
): number {
  if (!categories) return 0;
  return Object.values(categories).reduce(
    (sum, row) => sum + (row[field] ?? 0),
    0
  );
}

export function packHasBundleErrors(totalErrors: number | undefined): boolean {
  return (totalErrors ?? 0) > 0;
}