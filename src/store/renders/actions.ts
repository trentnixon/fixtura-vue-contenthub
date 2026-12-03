import { Render } from "@/types";
import { usePrivateRendersState } from "./private";
import {
  createRosterService,
  fetchAssetsByRender,
  fetchFixturaRenderDetails,
  fetchFixturesByRenderForRoster,
  fetchGroupingDetailsFromService,
  fetchRenderFromService,
  requestTeamRoster,
  saveRosterToCMS,
  submitRerenderRequestService,
  type RerenderRequestPayload,
  type RerenderRequestResponse,
} from "./service";

export async function fetchRenderAction(renderId: number) {
  try {
    const response = await fetchRenderFromService(renderId);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch render:", error);
    throw error;
  }
}

export async function fetchFixturaRenderById(
  userID: number,
  renderID: number,
  loading = true
) {
  const state = usePrivateRendersState();
  state.error = null;
  try {
    state.loading = loading;
    const response = await fetchFixturaRenderDetails(userID, renderID);

    if (response && response.data) {
      // Validate that the response matches the expected structure
      const render: Render = response.data;
      if (render.id === renderID) {
        state.selectedRender = render;
      }
    } else {
      throw new Error("Invalid data structure");
    }
  } catch (error) {
    state.error = (error as Error).message;
    if (state.selectedRender?.id === renderID) {
      state.selectedRender = null;
    }
  } finally {
    state.loading = false;
  }
}

// Action to fetch grouping details by grouping category
export async function fetchGroupingDetails(
  userID: number,
  renderID: number,
  groupingCategory: string
) {
  const state = usePrivateRendersState();

  try {
    state.loading = true;
    state.error = null; // Reset error before fetching
    state.selectedGrouping = null;
    // Pass decoded grouping category - will be encoded in the service layer
    const response = await fetchGroupingDetailsFromService(
      userID,
      renderID,
      groupingCategory
    );

    if (response && response.data) {
      // Set the selected grouping details in the state
      state.selectedGrouping = response.data;
    } else {
      throw new Error("Invalid data structure");
    }
  } catch (error) {
    state.selectedGrouping = null; // Clear selected grouping on error
    state.error = `Failed to fetch grouping details: ${
      (error as Error).message
    }`;
  } finally {
    state.loading = false;
  }
}

export function clearSelectedFixturaAsset() {
  const state = usePrivateRendersState();
  state.selectedFixturaAsset = null;
  state.error = null;
}

export async function fetchAssetsByRenderAction(
  userID: number,
  renderID: number,
  groupingCategory: string,
  assetType: string,
  showLoading = true
) {
  const state = usePrivateRendersState();

  try {
    if (showLoading) state.loading = true;
    state.error = null;

    console.log("[fetchAssetsByRenderAction] Calling API with:", {
      userID,
      renderID,
      groupingCategory,
      assetType,
    });

    // Pass decoded grouping category - will be encoded in the service layer
    const response = await fetchAssetsByRender(
      userID,
      renderID,
      groupingCategory,
      assetType
    );

    console.log("[fetchAssetsByRenderAction] API Response:", response);

    if (response && response.data) {
      state.selectedFixturaAsset = response.data; // Set the assets in the state
      console.log(
        "[fetchAssetsByRenderAction] Assets set in state:",
        state.selectedFixturaAsset
      );
    } else {
      console.warn(
        "[fetchAssetsByRenderAction] Invalid response structure:",
        response
      );
      state.selectedFixturaAsset = null;
      throw new Error(
        "Invalid assets data structure - response.data is null or undefined"
      );
    }
  } catch (error) {
    console.error("[fetchAssetsByRenderAction] Error:", error);
    state.error = `Failed to fetch assets: ${(error as Error).message}`;
    state.selectedFixturaAsset = null;
  } finally {
    if (showLoading) state.loading = false;
  }
}

export async function fetchFixturesByRenderForRosterPosters(
  userID: number,
  renderID: number,
  groupingCategory: string,
  sport: string
) {
  const state = usePrivateRendersState();

  try {
    // change these loading states to be more specific
    //state.loading = true;
    //state.error = null;

    // Pass decoded grouping category - will be encoded in the service layer
    const response = await fetchFixturesByRenderForRoster(
      userID,
      renderID,
      groupingCategory,
      sport
    );

    if (response && response.data) {
      state.selectedFixturesForRosters = [...response.data]; // Set the fixtures in the state
    } else {
      throw new Error("Invalid fixtures data structure");
    }
  } catch (error) {
    console.error("[Store] Error fetching fixtures:", error);
    state.error = `Failed to fetch fixtures: ${(error as Error).message}`;
  } finally {
    //state.loading = false;
  }
}

export async function requestTeamRosterAction(renderID: number) {
  const state = usePrivateRendersState();

  try {
    state.loading = true;
    //state.error = null;

    const response = await requestTeamRoster(renderID);
    if (response && response.data && response.data.status) {
      //state.requestStatus = "success";
      //state.selectedRenderId = response.data.renderId;
    } else {
      //throw new Error(response?.data?.message || "An unknown error occurred");
    }
  } catch (error) {
    //state.error = (error as Error).message;
    //state.requestStatus = "fail";
  } finally {
    state.loading = false;
  }
}

export async function saveRosterChanges(gameId: number, updatedRoster: object) {
  try {
    await saveRosterToCMS(gameId, updatedRoster);
  } catch (error) {
    console.error("Error in saveRosterChanges action:", error);
  }
}

export async function createTeamRosterAction(
  renderId: number,
  groupingId: string
) {
  const state = usePrivateRendersState();

  try {
    //state.loading = true;
    state.error = null;
    const response = await createRosterService(renderId, groupingId);
    if (response) {
      console.log("Roster creation job added successfully");
    } else {
      throw new Error("Failed to add roster creation job");
    }
  } catch (error) {
    state.error = `Failed to create team roster: ${(error as Error).message}`;
  } finally {
    //state.loading = false;
  }
}

export async function submitRerenderRequestAction(
  payload: RerenderRequestPayload
): Promise<RerenderRequestResponse | null> {
  const state = usePrivateRendersState();

  try {
    state.loading = true;
    state.error = null;

    const response = await submitRerenderRequestService(payload);

    if (response && response.data) {
      return response.data;
    } else {
      throw new Error("Invalid response structure");
    }
  } catch (error) {
    const errorMessage = (error as Error).message;
    state.error = `Failed to submit rerender request: ${errorMessage}`;
    throw error;
  } finally {
    state.loading = false;
  }
}
