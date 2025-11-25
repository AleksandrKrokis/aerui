import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

export interface AerospikeRecord {
  key: any;
  bins: Record<string, any>;
  ttl: number;
  gen: number;
}

export const aerospikeApi = {
  // Cluster
  async getClusterInfo() {
    const { data } = await api.get('/api/cluster/info');
    return data;
  },

  async getClusterStats() {
    const { data } = await api.get('/api/cluster/stats');
    return data;
  },

  async getNamespaces() {
    const { data } = await api.get('/api/cluster/namespaces');
    return data;
  },

  async getNamespaceInfo(namespace: string) {
    const { data } = await api.get(`/api/cluster/namespaces/${namespace}`);
    return data;
  },

  async getSets(namespace: string) {
    const { data } = await api.get(`/api/cluster/namespaces/${namespace}/sets`);
    return data;
  },

  // Records
  async scanRecords(namespace: string, set?: string, limit: number = 100) {
    const { data } = await api.get('/api/records/scan', {
      params: { namespace, set, limit },
    });
    return data;
  },

  async getRecord(namespace: string, key: any, set?: string) {
    const { data } = await api.post('/api/records/get', {
      namespace,
      set,
      key,
    });
    return data;
  },

  async putRecord(namespace: string, key: any, bins: Record<string, any>, set?: string, ttl?: number) {
    const { data } = await api.post('/api/records/put', {
      namespace,
      set,
      key,
      bins,
      ttl,
    });
    return data;
  },

  async deleteRecord(namespace: string, key: any, set?: string) {
    const { data } = await api.post('/api/records/delete', {
      namespace,
      set,
      key,
    });
    return data;
  },

  async query(namespace: string, bin: string, value?: any, set?: string, limit: number = 100) {
    const { data } = await api.post('/api/records/query', {
      namespace,
      set,
      bin,
      value,
      limit,
    });
    return data;
  },

  async getIndexes(namespace: string) {
    const { data } = await api.get('/api/records/indexes', {
      params: { namespace },
    });
    return data;
  },

  async testConnection() {
    const { data } = await api.get('/api/test-connection');
    return data;
  },
};
