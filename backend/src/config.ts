import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  aerospike: {
    hosts: process.env.AEROSPIKE_HOST || 'localhost',
    port: parseInt(process.env.AEROSPIKE_PORT || '3000', 10),
    namespace: process.env.AEROSPIKE_NAMESPACE || 'test',
  },
};
