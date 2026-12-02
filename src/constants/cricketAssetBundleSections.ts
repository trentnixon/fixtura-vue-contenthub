export type CricketAssetBundleSectionId =
  | "results"
  | "statusNumbers"
  | "upcoming"
  | "other";

export interface CricketAssetBundleSection {
  id: CricketAssetBundleSectionId;
  title: string;
  compositionIds: readonly string[];
}

export const CRICKET_ASSET_BUNDLE_SECTIONS: readonly CricketAssetBundleSection[] =
  [
    {
      id: "results",
      title: "Match results",
      compositionIds: [
        "CricketResults",
        "CricketResultsLite",
        "CricketResultSingle",
      ],
    },
    {
      id: "statusNumbers",
      title: "Stats & performances",
      compositionIds: [
        "CricketTop5Batting",
        "CricketTop5Bowling",
        "CricketTeamOfTheWeek",
        "CricketBattingPerformances",
        "CricketBowlingPerformances",
      ],
    },
    {
      id: "upcoming",
      title: "Fixtures, ladder & rosters",
      compositionIds: ["CricketUpcoming", "CricketLadder", "CricketRoster"],
    },
  ];

/** Omit from bundle “Other” section when unmapped (roster is gated in builder). */
export const GROUPING_TABLE_EXCLUDED_COMPOSITION_IDS = new Set([
  "CricketRoster",
]);

export interface BuildCricketBundleSectionRowsOptions {
  /** Club accounts: show Team Roster as an Upcoming row even when stats are missing. */
  includeTeamRoster?: boolean;
}

/** Composition IDs that show the Hub “New” chip in grouping navigation. */
export const HUB_NEW_BADGE_COMPOSITION_IDS = new Set(["CricketResultsLite"]);

export function isHubNewAsset(type: string): boolean {
  const normalized = toPascalCaseCompositionId(type).toLowerCase();
  return [...HUB_NEW_BADGE_COMPOSITION_IDS].some(
    (id) => id.toLowerCase() === normalized
  );
}

export interface GroupingAssetRow {
  type: string;
  downloadCount: number;
  articleCount: number;
  link: string;
}

export type GroupingAssetSectionView = CricketAssetBundleSection & {
  items: GroupingAssetRow[];
};

export function toPascalCaseCompositionId(str: string): string {
  return str
    .replace(/(^|_|-|\s)+(\w)/g, (_, __, c) => c.toUpperCase())
    .replace(/^(\w)/, (c) => c.toUpperCase());
}

function findAssetsByTypeKey(
  assetsByType: Record<string, { downloads: number; aiArticles: number }>,
  compositionId: string
): { key: string; stats: { downloads: number; aiArticles: number } } | null {
  const target = toPascalCaseCompositionId(compositionId);
  const key = Object.keys(assetsByType).find(
    (k) => toPascalCaseCompositionId(k) === target
  );
  if (!key) return null;
  return { key, stats: assetsByType[key] };
}

export function buildCricketBundleSectionRows(
  assetsByType: Record<string, { downloads: number; aiArticles: number }>,
  getLink: (type: string) => string,
  options?: BuildCricketBundleSectionRowsOptions
): GroupingAssetSectionView[] {
  const mappedKeys = new Set<string>();
  const sections: GroupingAssetSectionView[] = [];

  for (const section of CRICKET_ASSET_BUNDLE_SECTIONS) {
    const items: GroupingAssetRow[] = [];
    for (const compositionId of section.compositionIds) {
      if (compositionId === "CricketRoster") {
        if (!options?.includeTeamRoster) continue;
        const match = findAssetsByTypeKey(assetsByType, compositionId);
        if (match) {
          mappedKeys.add(match.key);
          items.push({
            type: match.key,
            downloadCount: match.stats.downloads,
            articleCount: match.stats.aiArticles,
            link: getLink(match.key),
          });
        } else {
          mappedKeys.add("CricketRoster");
          items.push({
            type: "CricketRoster",
            downloadCount: 0,
            articleCount: 0,
            link: getLink("CricketRoster"),
          });
        }
        continue;
      }

      const match = findAssetsByTypeKey(assetsByType, compositionId);
      if (!match) continue;
      mappedKeys.add(match.key);
      items.push({
        type: match.key,
        downloadCount: match.stats.downloads,
        articleCount: match.stats.aiArticles,
        link: getLink(match.key),
      });
    }
    if (items.length > 0) {
      sections.push({ ...section, items });
    }
  }

  const otherItems: GroupingAssetRow[] = Object.entries(assetsByType)
    .filter(([type]) => {
      if (mappedKeys.has(type)) return false;
      const normalized = toPascalCaseCompositionId(type);
      return !GROUPING_TABLE_EXCLUDED_COMPOSITION_IDS.has(normalized);
    })
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([type, stats]) => ({
      type,
      downloadCount: stats.downloads,
      articleCount: stats.aiArticles,
      link: getLink(type),
    }));

  if (otherItems.length > 0) {
    sections.push({
      id: "other",
      title: "Other",
      compositionIds: [],
      items: otherItems,
    });
  }

  return sections;
}