import { defineStore } from 'pinia';
import { ref } from 'vue';
import { aerospikeApi } from '../api/aerospike';

export const useAerospikeStore = defineStore('aerospike', () => {
  const namespaces = ref<string[]>([]);
  const selectedNamespace = ref<string | null>(null);
  const sets = ref<string[]>([]);
  const selectedSet = ref<string | null>(null);
  const loading = ref(false);
  const connectionStatus = ref<'connected' | 'disconnected' | 'checking'>('checking');

  async function loadNamespaces() {
    loading.value = true;
    try {
      const data = await aerospikeApi.getNamespaces();
      namespaces.value = data.namespaces;
      if (data.namespaces.length > 0 && !selectedNamespace.value) {
        selectedNamespace.value = data.namespaces[0];
        await loadSets(data.namespaces[0]);
      }
    } catch (error) {
      console.error('Failed to load namespaces:', error);
    } finally {
      loading.value = false;
    }
  }

  async function loadSets(namespace: string) {
    loading.value = true;
    try {
      const data = await aerospikeApi.getSets(namespace);
      sets.value = data.sets;
      selectedSet.value = null;
    } catch (error) {
      console.error('Failed to load sets:', error);
    } finally {
      loading.value = false;
    }
  }

  async function checkConnection() {
    connectionStatus.value = 'checking';
    try {
      await aerospikeApi.testConnection();
      connectionStatus.value = 'connected';
    } catch (error) {
      connectionStatus.value = 'disconnected';
    }
  }

  function selectNamespace(namespace: string) {
    selectedNamespace.value = namespace;
    loadSets(namespace);
  }

  function selectSet(set: string | null) {
    selectedSet.value = set;
  }

  return {
    namespaces,
    selectedNamespace,
    sets,
    selectedSet,
    loading,
    connectionStatus,
    loadNamespaces,
    loadSets,
    selectNamespace,
    selectSet,
    checkConnection,
  };
});
