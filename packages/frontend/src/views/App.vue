<script setup lang="ts">
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import { ref, onMounted, computed } from "vue";
import { useSDK } from "@/plugins/sdk";

const sdk = useSDK();
const paths = ref<string[]>([]);
const filterText = ref("");

const fetchPaths = async () => {
  const result = await sdk.backend.getPaths();
  paths.value = result;
};

const onClear = async () => {
  if (confirm("Are you sure you want to clear all discovered paths?")) {
    await sdk.backend.clearPaths();
    await fetchPaths();
  }
};

const onDownload = () => {
  const blob = new Blob([paths.value.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "path-wordlist.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const filteredPaths = computed(() => {
  if (!filterText.value) return paths.value;
  return paths.value.filter(p => 
    p.toLowerCase().includes(filterText.value.toLowerCase())
  );
});

onMounted(() => {
  fetchPaths();
  // Auto-refresh every 3 seconds
  const interval = setInterval(fetchPaths, 3000);
  return () => clearInterval(interval);
});
</script>

<template>
  <div class="p-6 flex flex-col gap-6 h-full overflow-hidden bg-caido-surface-750">
    <div class="flex items-center justify-between">
      <div class="flex flex-col gap-1">
        <h1 class="text-3xl font-bold text-caido-primary-500">Path Harvester</h1>
        <p class="text-caido-surface-400">Automatically capture unique path segments from HTTP history.</p>
      </div>
      <div class="flex gap-3">
        <Button label="Download Wordlist" @click="onDownload" class="p-button-success" />
        <Button label="Clear All" @click="onClear" class="p-button-danger" />
      </div>
    </div>

    <div class="flex flex-col gap-4 flex-grow overflow-hidden bg-caido-surface-800 p-4 rounded-lg border border-caido-surface-700 shadow-lg">
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2">
          <span class="text-xl font-semibold text-caido-surface-200">Discovered:</span>
          <span class="text-xl font-bold text-caido-primary-400">{{ paths.length }}</span>
        </div>
        <div class="flex-grow"></div>
        <InputText v-model="filterText" placeholder="Search segments..." class="w-64" />
      </div>

      <div class="flex-grow overflow-y-auto border border-caido-surface-700 rounded bg-caido-surface-900">
        <div v-if="filteredPaths.length === 0" class="p-10 text-center text-caido-surface-500 italic">
          No segments found matching your filter.
        </div>
        <div v-else class="divide-y divide-caido-surface-800">
          <div v-for="path in filteredPaths" :key="path" class="p-3 hover:bg-caido-surface-800 transition-colors text-caido-surface-300 font-mono">
            {{ path }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.p-button-success {
  background-color: #10b981;
  border-color: #10b981;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
}
.p-button-danger {
  background-color: #ef4444;
  border-color: #ef4444;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
}
.p-button-success:hover {
  background-color: #059669;
}
.p-button-danger:hover {
  background-color: #dc2626;
}
</style>
