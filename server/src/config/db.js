import dns from 'node:dns';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

async function connectExternal(uri) {
  await mongoose.connect(uri, {
    dbName: 'habitflow',
    serverSelectionTimeoutMS: 8000,
  });
  console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
  return { mode: 'external', uri };
}

export async function connectDB() {
  const configuredUri = process.env.MONGO_URI?.trim();

  if (configuredUri) {
    try {
      return await connectExternal(configuredUri);
    } catch (err) {
      const isSrvError =
        configuredUri.startsWith('mongodb+srv://') &&
        /querySrv|ECONNREFUSED|ESERVFAIL|ETIMEOUT/i.test(err.message);

      if (isSrvError) {
        try {
          // Windows/local DNS stubs sometimes reject SRV lookups required by mongodb+srv://
          dns.setServers(['8.8.8.8', '1.1.1.1']);
          return await connectExternal(configuredUri);
        } catch (retryErr) {
          console.warn(`[DB] Failed to connect to MONGO_URI (${retryErr.message}). Falling back to embedded MongoDB...`);
        }
      } else {
        console.warn(`[DB] Failed to connect to MONGO_URI (${err.message}). Falling back to embedded MongoDB...`);
      }
    }
  }

  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'habitpop',
    },
  });

  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log(`[DB] Connected to embedded MongoDB server (${memUri})`);
  return { mode: 'memory', uri: memUri };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
