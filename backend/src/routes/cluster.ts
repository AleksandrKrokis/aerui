import { Router } from 'express';
import { getClient } from '../aerospike-client';
import Aerospike from 'aerospike';

const router = Router();

// Get cluster info
router.get('/info', async (req, res) => {
  try {
    const client = await getClient();
    const info = await client.infoAll('build', { timeout: 1000 });

    const nodes: any[] = [];
    for (const [hostKey, response] of Object.entries(info)) {
      let host = hostKey;
      let build = '';

      if (typeof response === 'object' && response !== null && 'info' in response) {
        build = (response as any).info.replace('build\t', '').trim();
        if ((response as any).host && (response as any).host.node_id) {
          host = (response as any).host.node_id;
        }
      } else if (typeof response === 'string') {
        build = response;
      }

      nodes.push({
        host,
        build,
      });
    }

    res.json({ nodes });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get cluster statistics
router.get('/stats', async (req, res) => {
  try {
    const client = await getClient();
    const stats = await client.infoAll('statistics', { timeout: 1000 });

    const nodeStats = [];
    for (const [hostKey, response] of Object.entries(stats)) {
      const statsObj: any = {};
      let host = hostKey;
      let info = '';

      if (typeof response === 'object' && response !== null && 'info' in response) {
        info = (response as any).info;
        if ((response as any).host && (response as any).host.node_id) {
          host = (response as any).host.node_id;
        }
      } else if (typeof response === 'string') {
        info = response;
      }

      info.split(';').forEach((pair: string) => {
        const [key, value] = pair.split('=');
        if (key && value) {
          statsObj[key] = value;
        }
      });
      nodeStats.push({
        host,
        stats: statsObj,
      });
    }

    res.json({ nodes: nodeStats });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get namespaces
router.get('/namespaces', async (req, res) => {
  try {
    const client = await getClient();
    const namespaces = await client.infoAll('namespaces', { timeout: 1000 });

    const namespaceList = new Set<string>();
    for (const response of Object.values(namespaces)) {
      if (typeof response === 'object' && response !== null && 'info' in response) {
        const info = (response as any).info;
        if (typeof info === 'string') {
          info.split(/[\t\n;]/).forEach((ns: string) => {
            const trimmed = ns.trim();
            if (trimmed && trimmed !== 'namespaces') {
              namespaceList.add(trimmed);
            }
          });
        }
      }
    }

    res.json({ namespaces: Array.from(namespaceList) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get namespace info
router.get('/namespaces/:namespace', async (req, res) => {
  try {
    const client = await getClient();
    const { namespace } = req.params;
    const info = await client.infoAll(`namespace/${namespace}`, { timeout: 1000 });

    const namespaceInfo: any = {};
    for (const [hostKey, response] of Object.entries(info)) {
      const statsObj: any = {};
      let host = hostKey;
      let infoStr = '';

      if (typeof response === 'object' && response !== null && 'info' in response) {
        infoStr = (response as any).info;
        if ((response as any).host && (response as any).host.node_id) {
          host = (response as any).host.node_id;
        }
      } else if (typeof response === 'string') {
        infoStr = response;
      }

      infoStr.split(';').forEach((pair: string) => {
        const [key, value] = pair.split('=');
        if (key && value) {
          statsObj[key] = value;
        }
      });
      namespaceInfo[host] = statsObj;
    }

    res.json(namespaceInfo);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get sets in namespace
router.get('/namespaces/:namespace/sets', async (req, res) => {
  try {
    const client = await getClient();
    const { namespace } = req.params;
    const setsInfo = await client.infoAll('sets', { timeout: 1000 });

    const sets = new Set<string>();
    for (const response of Object.values(setsInfo)) {
      let info = '';
      if (typeof response === 'object' && response !== null && 'info' in response) {
        info = (response as any).info;
      } else if (typeof response === 'string') {
        info = response;
      }

      const lines = info.split(/[\n;]/);
      lines.forEach((line: string) => {
        if (line.includes(`ns=${namespace}`)) {
          const setMatch = line.match(/set=([^:]+)/);
          if (setMatch && setMatch[1]) {
            sets.add(setMatch[1]);
          }
        }
      });
    }

    res.json({ sets: Array.from(sets) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
