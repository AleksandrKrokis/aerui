<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAerospikeStore } from '../stores/aerospike';
import { aerospikeApi, type AerospikeRecord } from '../api/aerospike';
import RecordList from '../components/RecordList.vue';
import RecordEditor from '../components/RecordEditor.vue';

const store = useAerospikeStore();
const selectedSet = ref<string>('');
const bin = ref('');
const value = ref('');
const limit = ref(100);
const results = ref<AerospikeRecord[]>([]);
const loading = ref(false);
const indexes = ref<any[]>([]);
const selectedRecord = ref<AerospikeRecord | null>(null);
const showEditor = ref(false);

async function loadIndexes() {
  if (!store.selectedNamespace) return;

  try {
    const data = await aerospikeApi.getIndexes(store.selectedNamespace);
    indexes.value = data.indexes;
  } catch (error: any) {
    console.error('Failed to load indexes:', error);
  }
}

async function executeQuery() {
  if (!store.selectedNamespace || !bin.value) {
    alert('Please select a namespace and enter a bin name');
    return;
  }

  loading.value = true;
  try {
    const data = await aerospikeApi.query(
      store.selectedNamespace,
      bin.value,
      value.value || undefined,
      selectedSet.value || undefined,
      limit.value
    );
    results.value = data.records;
  } catch (error: any) {
    console.error('Query failed:', error);
    alert('Query failed: ' + error.message);
    results.value = [];
  } finally {
    loading.value = false;
  }
}

function handleRecordSelect(record: AerospikeRecord) {
  selectedRecord.value = record;
  showEditor.value = true;
}

function handleEditorClose() {
  showEditor.value = false;
  selectedRecord.value = null;
}

onMounted(() => {
  loadIndexes();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-3xl font-bold text-gray-900">Query Builder</h2>
    </div>

    <div class="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Namespace *
            </label>
            <select
              :value="store.selectedNamespace"
              @change="store.selectNamespace(($event.target as HTMLSelectElement).value); loadIndexes()"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option v-for="ns in store.namespaces" :key="ns" :value="ns">
                {{ ns }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Set (optional)
            </label>
            <input
              v-model="selectedSet"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter set name"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Bin Name *
            </label>
            <input
              v-model="bin"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter bin name"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Value (optional, for equality filter)
            </label>
            <input
              v-model="value"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter value"
            />
          </div>
        </div>

        <div class="flex items-end justify-between">
          <div class="w-48">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Limit
            </label>
            <input
              v-model.number="limit"
              type="number"
              min="1"
              max="10000"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <button
            @click="executeQuery"
            :disabled="loading"
            class="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
          >
            {{ loading ? 'Executing...' : 'Execute Query' }}
          </button>
        </div>
      </div>

      <div v-if="indexes.length > 0" class="mt-6 pt-6 border-t border-gray-200">
        <h4 class="text-sm font-medium text-gray-700 mb-3">Available Secondary Indexes</h4>
        <div class="space-y-2">
          <div
            v-for="(index, i) in indexes"
            :key="i"
            class="p-3 bg-blue-50 rounded-md text-sm"
          >
            <div class="font-medium text-blue-900">{{ index.indexname || index.set }}</div>
            <div class="text-blue-700 mt-1">
              Bin: {{ index.bin }}, Type: {{ index.type }}, Set: {{ index.set || 'all' }}
            </div>
          </div>
        </div>
      </div>

      <div class="mt-4 p-4 bg-yellow-50 rounded-md">
        <p class="text-sm text-yellow-800">
          <strong>Note:</strong> Queries require secondary indexes. Make sure you have created an index on the bin you're querying.
        </p>
      </div>
    </div>

    <div v-if="results.length > 0" class="bg-white shadow-sm rounded-lg border border-gray-200">
      <div class="px-6 py-4 border-b border-gray-200">
        <h3 class="text-lg font-medium text-gray-900">
          Query Results ({{ results.length }} records)
        </h3>
      </div>
      <RecordList
        :records="results"
        :loading="loading"
        @select="handleRecordSelect"
      />
    </div>

    <RecordEditor
      v-if="showEditor && selectedRecord"
      :record="selectedRecord"
      :namespace="store.selectedNamespace!"
      :set="selectedRecord.key.set"
      :is-new="false"
      @close="handleEditorClose"
    />
  </div>
</template>
