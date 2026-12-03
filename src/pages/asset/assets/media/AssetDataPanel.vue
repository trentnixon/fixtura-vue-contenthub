<template>
  <AssetSection title="Data">
    <p v-if="rows.length === 0" class="text-body-2 text-medium-emphasis mb-0">
      No data for this asset yet.
    </p>

    <v-table v-else density="compact" class="asset-data-table">
      <thead>
        <tr>
          <th>Item</th>
          <th>Type</th>
          <th>Files</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td>{{ row.name }}</td>
          <td>{{ row.type }}</td>
          <td>{{ row.files }}</td>
          <td>{{ row.status }}</td>
        </tr>
      </tbody>
    </v-table>

    <div v-if="metadataRows.length" class="mt-4">
      <h3 class="text-body-2 font-weight-medium mb-2">Details</h3>
      <v-table density="compact" class="asset-data-table">
        <tbody>
          <tr v-for="item in metadataRows" :key="item.key">
            <td class="text-medium-emphasis">{{ item.label }}</td>
            <td>{{ item.value }}</td>
          </tr>
        </tbody>
      </v-table>
    </div>
  </AssetSection>
</template>

<script setup>
import { computed } from "vue";
import AssetSection from "@/pages/asset/components/AssetSection.vue";

const props = defineProps({
  formattedAssets: {
    type: Array,
    required: true,
  },
  formattedArticles: {
    type: Array,
    required: true,
  },
});

function statusLabel(asset) {
  if (asset.hasError) return "Error";
  if (!asset.hasBeenProcessed) return "In progress";
  return "Ready";
}

function typeLabel(category) {
  if (category === "VIDEO") return "Video";
  if (category === "IMAGE") return "Images";
  return category || "Asset";
}

const rows = computed(() => {
  const media = props.formattedAssets.map((asset) => ({
    id: `asset-${asset.id}`,
    name: asset.name || "Asset",
    type: typeLabel(asset.category),
    files: Array.isArray(asset.downloads) ? asset.downloads.length : 0,
    status: statusLabel(asset),
  }));

  const articles = props.formattedArticles.map((article) => ({
    id: `article-${article.id}`,
    name: article.name || "Writeup",
    type: "Press Box",
    files: 1,
    status: "Ready",
  }));

  return [...media, ...articles];
});

const metadataRows = computed(() => {
  const seen = new Set();
  const items = [];

  props.formattedAssets.forEach((asset) => {
    const metadata = asset.metadata;
    if (!metadata || typeof metadata !== "object") return;
    Object.entries(metadata).forEach(([key, value]) => {
      if (seen.has(key)) return;
      if (!["string", "number", "boolean"].includes(typeof value)) return;
      const text = String(value).trim();
      if (!text) return;
      seen.add(key);
      items.push({
        key,
        label: key
          .replace(/[_-]+/g, " ")
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .replace(/\b\w/g, (char) => char.toUpperCase()),
        value: text,
      });
    });
  });

  return items;
});
</script>

<style scoped>
.asset-data-table {
  background: transparent;
}
</style>
