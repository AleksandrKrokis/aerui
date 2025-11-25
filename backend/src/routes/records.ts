import { Router } from 'express';
import { getClient } from '../aerospike-client';
import Aerospike from 'aerospike';

const router = Router();

// Scan records from a set
router.get('/scan', async (req, res) => {
  try {
    const client = await getClient();
    const { namespace, set, limit = '100' } = req.query;

    if (!namespace) {
      return res.status(400).json({ error: 'namespace is required' });
    }

    const records: any[] = [];
    const scan = client.scan(namespace as string, set as string);
    scan.concurrent = true;
    scan.nobins = false;

    let count = 0;
    const maxRecords = parseInt(limit as string, 10);

    const stream = scan.foreach();

    stream.on('data', (record: any) => {
      if (count < maxRecords) {
        records.push({
          key: record.key,
          bins: record.bins,
          ttl: record.ttl,
          gen: record.gen,
        });
        count++;
      } else {
        stream.abort();
      }
    });

    stream.on('error', (error: any) => {
      res.status(500).json({ error: error.message });
    });

    stream.on('end', () => {
      res.json({ records, total: count });
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get a specific record
router.post('/get', async (req, res) => {
  try {
    const client = await getClient();
    const { namespace, set, key } = req.body;

    if (!namespace || !key) {
      return res.status(400).json({ error: 'namespace and key are required' });
    }

    const recordKey = new Aerospike.Key(namespace, set || null, key);
    const record = await client.get(recordKey);

    res.json({
      key: record.key,
      bins: record.bins,
      ttl: record.ttl,
      gen: record.gen,
    });
  } catch (error: any) {
    if (error.code === Aerospike.status.ERR_RECORD_NOT_FOUND) {
      res.status(404).json({ error: 'Record not found' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Create or update a record
router.post('/put', async (req, res) => {
  try {
    const client = await getClient();
    const { namespace, set, key, bins, ttl } = req.body;

    if (!namespace || !key || !bins) {
      return res.status(400).json({ error: 'namespace, key, and bins are required' });
    }

    const recordKey = new Aerospike.Key(namespace, set || null, key);
    const meta = ttl ? { ttl } : undefined;

    await client.put(recordKey, bins, meta);

    res.json({ success: true, message: 'Record saved successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a record
router.post('/delete', async (req, res) => {
  try {
    const client = await getClient();
    const { namespace, set, key } = req.body;

    if (!namespace || !key) {
      return res.status(400).json({ error: 'namespace and key are required' });
    }

    const recordKey = new Aerospike.Key(namespace, set || null, key);
    await client.remove(recordKey);

    res.json({ success: true, message: 'Record deleted successfully' });
  } catch (error: any) {
    if (error.code === Aerospike.status.ERR_RECORD_NOT_FOUND) {
      res.status(404).json({ error: 'Record not found' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Execute a query (requires secondary index)
router.post('/query', async (req, res) => {
  try {
    const client = await getClient();
    const { namespace, set, bin, value, limit = 100 } = req.body;

    if (!namespace || !bin) {
      return res.status(400).json({ error: 'namespace and bin are required' });
    }

    const query = client.query(namespace, set);

    if (value !== undefined) {
      query.where(Aerospike.filter.equal(bin, value));
    }

    const records: any[] = [];
    let count = 0;

    const stream = query.foreach();

    stream.on('data', (record: any) => {
      if (count < limit) {
        records.push({
          key: record.key,
          bins: record.bins,
          ttl: record.ttl,
          gen: record.gen,
        });
        count++;
      } else {
        stream.abort();
      }
    });

    stream.on('error', (error: any) => {
      res.status(500).json({ error: error.message });
    });

    stream.on('end', () => {
      res.json({ records, total: count });
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get secondary indexes
router.get('/indexes', async (req, res) => {
  try {
    const client = await getClient();
    const { namespace } = req.query;

    if (!namespace) {
      return res.status(400).json({ error: 'namespace is required' });
    }

    const indexInfo = await client.infoAll(`sindex/${namespace}`, { timeout: 1000 });

    const indexes: any[] = [];
    for (const response of Object.values(indexInfo)) {
      if (response && response !== 'FAIL:201:no index') {
        const indexLines = response.split(';');
        indexLines.forEach((line: string) => {
          if (line.startsWith('ns=')) {
            const indexData: any = {};
            line.split(':').forEach((pair: string) => {
              const [key, value] = pair.split('=');
              if (key && value) {
                indexData[key] = value;
              }
            });
            if (Object.keys(indexData).length > 0) {
              indexes.push(indexData);
            }
          }
        });
      }
    }

    res.json({ indexes });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
