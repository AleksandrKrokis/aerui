<script setup lang="ts">
import { useAerospikeStore } from '../stores/aerospike';

const store = useAerospikeStore();

defineEmits<{
  refresh: [];
}>();
</script>

<template>
  <div class="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Namespace
        </label>
        <select
          :value="store.selectedNamespace"
          @change="store.selectNamespace(($event.target as HTMLSelectElement).value)"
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
        <select
          :value="store.selectedSet || ''"
          @change="store.selectSet(($event.target as HTMLSelectElement).value || null)"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">All sets</option>
          <option v-for="set in store.sets" :key="set" :value="set">
            {{ set }}
          </option>
        </select>
      </div>
    </div>
  </div>
</template>
