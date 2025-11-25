<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { aerospikeApi } from '../api/aerospike';
import { useAerospikeStore } from '../stores/aerospike';
import ClusterInfo from '../components/ClusterInfo.vue';
import NamespaceStats from '../components/NamespaceStats.vue';

const store = useAerospikeStore();
const clusterInfo = ref<any>(null);
const clusterStats = ref<any>(null);
const namespaceInfo = ref<any>(null);
const loading = ref(false);

async function loadClusterData() {
  loading.value = true;
  try {
    const [info, stats] = await Promise.all([
      aerospikeApi.getClusterInfo(),
      aerospikeApi.getClusterStats(),
    ]);
    clusterInfo.value = info;
    clusterStats.value = stats;

    if (store.selectedNamespace) {
      const nsInfo = await aerospikeApi.getNamespaceInfo(store.selectedNamespace);
      namespaceInfo.value = nsInfo;
    }
  } catch (error: any) {
    console.error('Failed to load cluster data:', error);
    alert('Failed to load cluster data: ' + error.message);
  } finally {
    loading.value = false;
  }
}

async function loadNamespaceInfo() {
  if (!store.selectedNamespace) return;

  try {
    const nsInfo = await aerospikeApi.getNamespaceInfo(store.selectedNamespace);
    namespaceInfo.value = nsInfo;
  } catch (error: any) {
    console.error('Failed to load namespace info:', error);
  }
}

onMounted(() => {
  loadClusterData();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-3xl font-bold text-gray-900">Cluster Monitoring</h2>
      <button
        @click="loadClusterData"
        :disabled="loading"
        class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
      >
        {{ loading ? 'Refreshing...' : 'Refresh' }}
      </button>
    </div>

    <ClusterInfo :info="clusterInfo" :stats="clusterStats" :loading="loading" />

    <div class="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-medium text-gray-900">Namespace Details</h3>
        <select
          :value="store.selectedNamespace || ''"
          @change="store.selectNamespace(($event.target as HTMLSelectElement).value); loadNamespaceInfo()"
          class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option v-for="ns in store.namespaces" :key="ns" :value="ns">
            {{ ns }}
          </option>
        </select>
      </div>

      <NamespaceStats :info="namespaceInfo" :loading="loading" />
    </div>
  </div>
</template>
