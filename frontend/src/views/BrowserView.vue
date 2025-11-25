<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useAerospikeStore } from '../stores/aerospike';
import { aerospikeApi, type AerospikeRecord } from '../api/aerospike';
import RecordList from '../components/RecordList.vue';
import RecordEditor from '../components/RecordEditor.vue';
import NamespaceSelector from '../components/NamespaceSelector.vue';

const store = useAerospikeStore();
const records = ref<AerospikeRecord[]>([]);
const loading = ref(false);
const selectedRecord = ref<AerospikeRecord | null>(null);
const showEditor = ref(false);
const isNewRecord = ref(false);
const scanLimit = ref(100);

async function loadRecords() {
  if (!store.selectedNamespace) return;

  loading.value = true;
  try {
    const data = await aerospikeApi.scanRecords(
      store.selectedNamespace,
      store.selectedSet || undefined,
      scanLimit.value
    );
    records.value = data.records;
  } catch (error: any) {
    console.error('Failed to load records:', error);
    alert('Failed to load records: ' + error.message);
  } finally {
    loading.value = false;
  }
}

function handleRecordSelect(record: AerospikeRecord) {
  selectedRecord.value = record;
  isNewRecord.value = false;
  showEditor.value = true;
}

function handleNewRecord() {
  selectedRecord.value = null;
  isNewRecord.value = true;
  showEditor.value = true;
}

function handleEditorClose() {
  showEditor.value = false;
  selectedRecord.value = null;
  loadRecords();
}

watch(
  () => store.selectedNamespace,
  () => {
    if (store.selectedNamespace) {
      loadRecords();
    }
  },
  { immediate: true }
);

watch(
  () => store.selectedSet,
  () => {
    loadRecords();
  }
);
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-3xl font-bold text-gray-900">Data Browser</h2>
      <button
        @click="handleNewRecord"
        class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        + New Record
      </button>
    </div>

    <NamespaceSelector @refresh="loadRecords" />

    <div class="bg-white shadow-sm rounded-lg border border-gray-200">
      <div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">Records</h3>
        <div class="flex items-center space-x-4">
          <label class="flex items-center space-x-2">
            <span class="text-sm text-gray-600">Limit:</span>
            <input
              v-model.number="scanLimit"
              type="number"
              min="10"
              max="10000"
              class="w-24 px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </label>
          <button
            @click="loadRecords"
            :disabled="loading"
            class="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
          >
            {{ loading ? 'Loading...' : 'Refresh' }}
          </button>
        </div>
      </div>

      <RecordList
        :records="records"
        :loading="loading"
        @select="handleRecordSelect"
      />
    </div>

    <RecordEditor
      v-if="showEditor"
      :record="selectedRecord"
      :namespace="store.selectedNamespace!"
      :set="store.selectedSet"
      :is-new="isNewRecord"
      @close="handleEditorClose"
    />
  </div>
</template>
