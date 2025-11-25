import Aerospike from 'aerospike';
import { config } from './config';

let client: Aerospike.Client | null = null;

export async function getClient(): Promise<Aerospike.Client> {
  if (!client) {
    const clientConfig = {
      hosts: `${config.aerospike.hosts}:${config.aerospike.port}`,
      policies: {
        read: new Aerospike.ReadPolicy({
          totalTimeout: 1000,
        }),
        write: new Aerospike.WritePolicy({
          totalTimeout: 1000,
        }),
      },
    };

    client = await Aerospike.connect(clientConfig);
    console.log('✅ Connected to Aerospike');
  }

  return client;
}

export async function closeClient(): Promise<void> {
  if (client) {
    client.close();
    client = null;
    console.log('❌ Disconnected from Aerospike');
  }
}
