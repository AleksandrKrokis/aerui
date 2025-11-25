<script setup lang="ts">
import { type AerospikeRecord } from '../api/aerospike';

defineProps<{
  records: AerospikeRecord[];
  loading: boolean;
}>();

const emit = defineEmits<{
  select: [record: AerospikeRecord];
}>();

function formatValue(value: any): string {
  if (typeof value === 'object') {
    return JSON.stringify(value, null, 2);
  }
  return String(value);
}

function getKeyDisplay(key: any): string {
  // If key has a user key, display it
  if (key.key !== undefined && key.key !== null) {
    return String(key.key);
  }

  // If only digest is available, convert to hex string
  if (key.digest) {
    if (key.digest.data && Array.isArray(key.digest.data)) {
      // Convert byte array to hex string
      const hexString = key.digest.data
        .map((byte: number) => byte.toString(16).padStart(2, '0'))
        .join('');
      return hexString.substring(0, 16) + '...';
    } else if (typeof key.digest === 'string') {
      return key.digest.substring(0, 16) + '...';
    }
  }

  return '[No Key]';
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
        <tr>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Key
          </th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Bins
          </th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            TTL
          </th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Gen
          </th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Actions
          </th>
        </tr>
      </thead>
      <tbody class="bg-white divide-y divide-gray-200">
        <tr v-if="loading">
          <td colspan="5" class="px-6 py-4 text-center text-gray-500">
            Loading records...
          </td>
        </tr>
        <tr v-else-if="records.length === 0">
          <td colspan="5" class="px-6 py-4 text-center text-gray-500">
            No records found
          </td>
        </tr>
        <tr
          v-for="(record, index) in records"
          :key="index"
          class="hover:bg-gray-50 cursor-pointer"
          @click="emit('select', record)"
        >
          <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
            {{ getKeyDisplay(record.key) }}
          </td>
          <td class="px-6 py-4 text-sm text-gray-500">
            <div class="max-w-md truncate">
              {{ Object.keys(record.bins).join(', ') }}
            </div>
          </td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            {{ record.ttl === -1 ? 'Never' : record.ttl }}
          </td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            {{ record.gen }}
          </td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            <button
              @click.stop="emit('select', record)"
              class="text-primary-600 hover:text-primary-900"
            >
              View
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
