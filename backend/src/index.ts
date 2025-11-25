import express from 'express';
import cors from 'cors';
import { config } from './config';
import { getClient, closeClient } from './aerospike-client';
import clusterRoutes from './routes/cluster';
import recordsRoutes from './routes/records';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/cluster', clusterRoutes);
app.use('/api/records', recordsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Test Aerospike connection
app.get('/api/test-connection', async (req, res) => {
  try {
    const client = await getClient();
    res.json({
      status: 'connected',
      message: 'Successfully connected to Aerospike'
    });
  } catch (error: any) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Start server
const server = app.listen(config.port, () => {
  console.log(`🚀 Server running on http://localhost:${config.port}`);
  console.log(`📊 Aerospike Admin API ready`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await closeClient();
  server.close(() => {
    console.log('HTTP server closed');
  });
});

process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server');
  await closeClient();
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
