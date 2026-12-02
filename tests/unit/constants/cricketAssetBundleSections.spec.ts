import {
  buildCricketBundleSectionRows,
  CRICKET_ASSET_BUNDLE_SECTIONS,
  isHubNewAsset,
} from "@/constants/cricketAssetBundleSections";

describe("cricketAssetBundleSections", () => {
  it("places ladder in Upcoming and lite results in Results", () => {
    const assetsByType = {
      CricketResultsLite: { downloads: 2, aiArticles: 1 },
      CricketLadder: { downloads: 1, aiArticles: 0 },
      CricketTop5Batting: { downloads: 1, aiArticles: 1 },
      CricketRoster: { downloads: 5, aiArticles: 0 },
    };

    const sections = buildCricketBundleSectionRows(assetsByType, (type) => `/x/${type}`);
    const titles = sections.map((s) => s.title);

    expect(titles).toEqual([
      "Match results",
      "Stats & performances",
      "Fixtures, ladder & rosters",
    ]);
    expect(
      sections.find((s) => s.title === "Match results")?.items.map((i) => i.type)
    ).toEqual([
      "CricketResultsLite",
    ]);
    expect(
      sections.find((s) => s.title === "Fixtures, ladder & rosters")?.items.map(
        (i) => i.type
      )
    ).toEqual([
      "CricketLadder",
    ]);
    expect(sections.some((s) => s.items.some((i) => i.type === "CricketRoster"))).toBe(
      false
    );
  });

  it("includes Team Roster in Upcoming for clubs", () => {
    const assetsByType = {
      CricketUpcoming: { downloads: 1, aiArticles: 0 },
      CricketRoster: { downloads: 5, aiArticles: 0 },
    };

    const sections = buildCricketBundleSectionRows(
      assetsByType,
      (type) => `/x/${type}`,
      { includeTeamRoster: true }
    );

    expect(
      sections.find((s) => s.id === "upcoming")?.items.map((i) => i.type)
    ).toEqual(["CricketUpcoming", "CricketRoster"]);
  });

  it("adds Team Roster row for clubs when stats are missing", () => {
    const sections = buildCricketBundleSectionRows({}, (type) => `/x/${type}`, {
      includeTeamRoster: true,
    });

    const upcoming = sections.find((s) => s.id === "upcoming");
    expect(upcoming?.items).toEqual([
      {
        type: "CricketRoster",
        downloadCount: 0,
        articleCount: 0,
        link: "/x/CricketRoster",
      },
    ]);
  });

  it("shows New badge only for Results Lite", () => {
    expect(isHubNewAsset("CricketResultsLite")).toBe(true);
    expect(isHubNewAsset("cricketresultslite")).toBe(true);
    expect(isHubNewAsset("CricketBattingPerformances")).toBe(false);
  });

  it("defines section order results → status → upcoming", () => {
    expect(CRICKET_ASSET_BUNDLE_SECTIONS.map((s) => s.id)).toEqual([
      "results",
      "statusNumbers",
      "upcoming",
    ]);
  });
});