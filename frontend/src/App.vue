<script setup lang="ts">
import { RouterView, useRouter } from 'vue-router';
import { onMounted } from 'vue';
import { useAerospikeStore } from './stores/aerospike';
import NavigationBar from './components/NavigationBar.vue';

const store = useAerospikeStore();
const router = useRouter();

onMounted(async () => {
  await store.checkConnection();
  await store.loadNamespaces();
});
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <NavigationBar />
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <RouterView />
    </main>
  </div>
</template>
