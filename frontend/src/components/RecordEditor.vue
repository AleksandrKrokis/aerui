<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { aerospikeApi, type AerospikeRecord } from '../api/aerospike';
import { XMarkIcon } from '@heroicons/vue/24/outline';

const props = defineProps<{
  record: AerospikeRecord | null;
  namespace: string;
  set: string | null;
  isNew: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const key = ref('');
const bins = ref<Record<string, any>>({});
const ttl = ref<number | undefined>(undefined);
const binKey = ref('');
const binValue = ref('');
const binType = ref<'string' | 'number' | 'boolean' | 'json'>('string');
const loading = ref(false);

const placeholderText = computed(() => {
  return binType.value === 'json' ? '{"key": "value"}' : 'Bin value';
});

onMounted(() => {
  if (!props.isNew && props.record) {
    key.value = props.record.key.key || '';
    bins.value = { ...props.record.bins };
    ttl.value = props.record.ttl === -1 ? undefined : props.record.ttl;
  }
});

function addBin() {
  if (!binKey.value) return;

  let value: any = binValue.value;

  switch (binType.value) {
    case 'number':
      value = Number(binValue.value);
      break;
    case 'boolean':
      value = binValue.value.toLowerCase() === 'true';
      break;
    case 'json':
      try {
        value = JSON.parse(binValue.value);
      } catch (e) {
        alert('Invalid JSON');
        return;
      }
      break;
  }

  bins.value[binKey.value] = value;
  binKey.value = '';
  binValue.value = '';
}

function removeBin(binName: string) {
  delete bins.value[binName];
}

async function save() {
  if (!key.value) {
    alert('Key is required');
    return;
  }

  if (Object.keys(bins.value).length === 0) {
    alert('At least one bin is required');
    return;
  }

  loading.value = true;
  try {
    await aerospikeApi.putRecord(
      props.namespace,
      key.value,
      bins.value,
      props.set || undefined,
      ttl.value
    );
    alert('Record saved successfully');
    emit('close');
  } catch (error: any) {
    alert('Failed to save record: ' + error.message);
  } finally {
    loading.value = false;
  }
}

async function deleteRecord() {
  if (!confirm('Are you sure you want to delete this record?')) {
    return;
  }

  loading.value = true;
  try {
    await aerospikeApi.deleteRecord(
      props.namespace,
      props.record?.key.key || key.value,
      props.set || undefined
    );
    alert('Record deleted successfully');
    emit('close');
  } catch (error: any) {
    alert('Failed to delete record: ' + error.message);
  } finally {
    loading.value = false;
  }
}

function formatValue(value: any): string {
  if (typeof value === 'object') {
    return JSON.stringify(value, null, 2);
  }
  return String(value);
}
</script>

<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">
          {{ isNew ? 'New Record' : 'Edit Record' }}
        </h3>
        <button @click="emit('close')" class="text-gray-400 hover:text-gray-500">
          <XMarkIcon class="w-6 h-6" />
        </button>
      </div>

      <div class="px-6 py-4 overflow-y-auto max-h-[calc(90vh-140px)]">
        <div class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Key
            </label>
            <input
              v-model="key"
              :disabled="!isNew"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
              placeholder="Enter key"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              TTL (seconds, leave empty for default)
            </label>
            <input
              v-model.number="ttl"
              type="number"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="e.g., 3600"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Bins
            </label>

            <div class="space-y-2 mb-4">
              <div
                v-for="(value, binName) in bins"
                :key="String(binName)"
                class="flex items-start space-x-2 p-3 bg-gray-50 rounded-md"
              >
                <div class="flex-1">
                  <div class="font-medium text-sm text-gray-700">{{ binName }}</div>
                  <div class="text-sm text-gray-500 mt-1">
                    <pre class="whitespace-pre-wrap">{{ formatValue(value) }}</pre>
                  </div>
                </div>
                <button
                  @click="removeBin(String(binName))"
                  class="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>

            <div class="border-t pt-4 space-y-3">
              <div class="grid grid-cols-2 gap-3">
                <input
                  v-model="binKey"
                  type="text"
                  class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Bin name"
                />
                <select
                  v-model="binType"
                  class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="string">String</option>
                  <option value="number">Number</option>
                  <option value="boolean">Boolean</option>
                  <option value="json">JSON</option>
                </select>
              </div>
              <div class="flex space-x-3">
                <input
                  v-model="binValue"
                  type="text"
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  :placeholder="placeholderText"
                />
                <button
                  @click="addBin"
                  class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  Add Bin
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="px-6 py-4 border-t border-gray-200 flex justify-between">
        <button
          v-if="!isNew"
          @click="deleteRecord"
          :disabled="loading"
          class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
        >
          Delete
        </button>
        <div v-else></div>
        <div class="space-x-3">
          <button
            @click="emit('close')"
            class="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            Cancel
          </button>
          <button
            @click="save"
            :disabled="loading"
            class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
          >
            {{ loading ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
