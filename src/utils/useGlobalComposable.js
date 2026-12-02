export const useGlobalComposable = () => {
  function getDisplayName(type) {
    const names = {
      CricketResults: "Weekend Results",
      CricketResultsLite: "Results Lite",
      CricketLadder: "Ladder",
      CricketTop5Bowling: "Top 5 Bowling",
      CricketTop5Batting: "Top 5 Batting",
      CricketTeamOfTheWeek: "Team of the Week",
      CricketBattingPerformances: "Batting Performances",
      CricketBowlingPerformances: "Bowling Performances",
      CricketUpcoming: "Upcoming Fixtures",
      CricketResultSingle: "Single Game Result",
      CricketRoster: "Roster Poster",
    };
    return names[type] || type;
  }

  return {
    getDisplayName,
  };
};
