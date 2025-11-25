<script setup lang="ts">
import { computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAerospikeStore } from '../stores/aerospike';
import { ServerIcon, ChartBarIcon, MagnifyingGlassIcon } from '@heroicons/vue/24/outline';

const router = useRouter();
const route = useRoute();
const store = useAerospikeStore();

const navigation = [
  { name: 'Browser', path: '/browser', icon: ServerIcon },
  { name: 'Monitoring', path: '/monitoring', icon: ChartBarIcon },
  { name: 'Query', path: '/query', icon: MagnifyingGlassIcon },
];

const statusColor = computed(() => {
  switch (store.connectionStatus) {
    case 'connected':
      return 'bg-green-500';
    case 'disconnected':
      return 'bg-red-500';
    default:
      return 'bg-yellow-500';
  }
});
</script>

<template>
  <nav class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16">
        <div class="flex">
          <div class="flex-shrink-0 flex items-center">
            <h1 class="text-2xl font-bold text-primary-600">AeroUI</h1>
            <span class="ml-2 text-sm text-gray-500">Aerospike Admin</span>
          </div>
          <div class="hidden sm:ml-8 sm:flex sm:space-x-8">
            <button
              v-for="item in navigation"
              :key="item.path"
              @click="router.push(item.path)"
              :class="[
                route.path === item.path
                  ? 'border-primary-500 text-gray-900'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
                'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium',
              ]"
            >
              <component :is="item.icon" class="w-5 h-5 mr-2" />
              {{ item.name }}
            </button>
          </div>
        </div>
        <div class="flex items-center">
          <div class="flex items-center space-x-2">
            <div :class="['w-3 h-3 rounded-full', statusColor]"></div>
            <span class="text-sm text-gray-600">
              {{ store.connectionStatus === 'connected' ? 'Connected' : store.connectionStatus === 'disconnected' ? 'Disconnected' : 'Checking...' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>
