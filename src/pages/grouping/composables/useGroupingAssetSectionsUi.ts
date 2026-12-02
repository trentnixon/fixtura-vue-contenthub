import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  watch,
  type ComputedRef,
} from "vue";

export type GroupingTableDensity = "compact" | "comfortable";

const DENSITY_STORAGE_KEY = "fixtura-hub-grouping-table-density";
const EXPANDED_STORAGE_KEY = "fixtura-hub-grouping-sections-expanded";

function readDensity(): GroupingTableDensity {
  try {
    const raw = localStorage.getItem(DENSITY_STORAGE_KEY);
    if (raw === "compact" || raw === "comfortable") return raw;
  } catch {
    /* private mode / unavailable */
  }
  return "comfortable";
}

function readExpanded(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(EXPANDED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, boolean>;
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch {
    /* ignore */
  }
  return {};
}

export function sectionAnchorId(sectionId: string): string {
  return `bundle-section-${sectionId}`;
}

/** Clears fixed app bar when scrolling to in-page sections. */
export const GROUPING_SCROLL_OFFSET_PX = 80;

export function useGroupingAssetSectionsUi(sectionIds: ComputedRef<string[]>) {
  const tableDensity = ref<GroupingTableDensity>(readDensity());
  const sectionExpanded = ref<Record<string, boolean>>(readExpanded());
  const activeSectionId = ref<string | null>(null);

  let observer: IntersectionObserver | null = null;

  function ensureSectionDefaults(ids: string[]) {
    const next = { ...sectionExpanded.value };
    let changed = false;
    for (const id of ids) {
      if (next[id] === undefined) {
        next[id] = true;
        changed = true;
      }
    }
    if (changed) sectionExpanded.value = next;
  }

  function persistExpanded() {
    try {
      localStorage.setItem(
        EXPANDED_STORAGE_KEY,
        JSON.stringify(sectionExpanded.value)
      );
    } catch {
      /* ignore */
    }
  }

  function persistDensity() {
    try {
      localStorage.setItem(DENSITY_STORAGE_KEY, tableDensity.value);
    } catch {
      /* ignore */
    }
  }

  function isSectionExpanded(sectionId: string): boolean {
    return sectionExpanded.value[sectionId] !== false;
  }

  function toggleSectionExpanded(sectionId: string) {
    sectionExpanded.value = {
      ...sectionExpanded.value,
      [sectionId]: !isSectionExpanded(sectionId),
    };
    persistExpanded();
  }

  function focusSection(sectionId: string) {
    const el = document.getElementById(sectionAnchorId(sectionId));
    if (!el) return;
    if (!el.hasAttribute("tabindex")) {
      el.setAttribute("tabindex", "-1");
    }
    el.focus({ preventScroll: true });
  }

  function scrollToSection(
    sectionId: string,
    options?: { focusAfterScroll?: boolean }
  ) {
    const el = document.getElementById(sectionAnchorId(sectionId));
    if (!el) return;
    activeSectionId.value = sectionId;
    const top =
      el.getBoundingClientRect().top +
      window.scrollY -
      GROUPING_SCROLL_OFFSET_PX;
    window.scrollTo({ top, behavior: "smooth" });
    if (options?.focusAfterScroll) {
      window.setTimeout(() => focusSection(sectionId), 400);
    }
  }

  function handleSectionNavKeydown(
    event: KeyboardEvent,
    sectionIdsList: string[],
    onActivate: (sectionId: string) => void
  ) {
    if (!sectionIdsList.length) return;

    const focusedIndex = sectionIdsList.findIndex(
      (id) => id === activeSectionId.value
    );
    let targetIndex =
      focusedIndex >= 0 ? focusedIndex : 0;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        targetIndex = Math.min(targetIndex + 1, sectionIdsList.length - 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        targetIndex = Math.max(targetIndex - 1, 0);
        break;
      case "Home":
        event.preventDefault();
        targetIndex = 0;
        break;
      case "End":
        event.preventDefault();
        targetIndex = sectionIdsList.length - 1;
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        onActivate(sectionIdsList[targetIndex]);
        return;
      default:
        return;
    }

    const nextId = sectionIdsList[targetIndex];
    activeSectionId.value = nextId;
    const navRoot = event.currentTarget as HTMLElement | null;
    const items = navRoot?.querySelectorAll<HTMLElement>(".v-list-item");
    items?.[targetIndex]?.focus();
  }

  function bindScrollSpy() {
    observer?.disconnect();

    const ids = sectionIds.value;
    if (!ids.length) {
      activeSectionId.value = null;
      return;
    }

    activeSectionId.value ??= ids[0];

    const visibleRatios = new Map<string, number>();

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id.replace(/^bundle-section-/, "");
          if (!id) continue;
          visibleRatios.set(id, entry.intersectionRatio);
        }
        let bestId: string | null = null;
        let bestRatio = 0;
        for (const id of ids) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId && bestRatio > 0) {
          activeSectionId.value = bestId;
        }
      },
      {
        root: null,
        rootMargin: `-${GROUPING_SCROLL_OFFSET_PX}px 0px -55% 0px`,
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      }
    );

    for (const id of ids) {
      const el = document.getElementById(sectionAnchorId(id));
      if (el) observer.observe(el);
    }
  }

  watch(
    sectionIds,
    (ids) => {
      ensureSectionDefaults(ids);
      if (typeof window !== "undefined") {
        requestAnimationFrame(() => bindScrollSpy());
      }
    },
    { immediate: true }
  );

  watch(tableDensity, persistDensity);

  onMounted(() => {
    requestAnimationFrame(() => bindScrollSpy());
  });

  onUnmounted(() => {
    observer?.disconnect();
  });

  const showStatColumns = computed(() => tableDensity.value === "comfortable");

  return {
    tableDensity,
    activeSectionId,
    showStatColumns,
    isSectionExpanded,
    toggleSectionExpanded,
    scrollToSection,
    focusSection,
    handleSectionNavKeydown,
    sectionAnchorId,
  };
}