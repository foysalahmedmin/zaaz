import { Request, Response } from 'express';
import app from './app';
import { initializeRedis } from './config/redis';
import { initializeSocket } from './config/socket';
import { initializeDB } from './config/db';

let isDbConnected = false;
let isRedisInitialized = false;

// Connect MongoDB once per serverless instance
const connectDB = async () => {
  if (!isDbConnected) {
    await initializeDB();
    isDbConnected = true;
  }
};

// Initialize Redis once per serverless instance
const connectRedis = async () => {
  if (!isRedisInitialized) {
    try {
      await initializeRedis();
      console.log('🔌 Redis initialized (Serverless)');
    } catch (err) {
      console.warn('⚠️ Redis failed (Serverless)', err);
    }
    isRedisInitialized = true;
  }
};

// Serverless handler
export default async function handler(req: Request, res: Response) {
  try {
    // Connect resources once
    await connectDB();
    await connectRedis();

    // Optional: Initialize socket (won't persist in serverless)
    try {
      await initializeSocket(null as any); // Serverless e socket long-living connection possible na
    } catch (err) {
      console.warn('⚠️ Socket initialization skipped in serverless', err);
    }

    // Let Express handle the request
    app(req, res);
  } catch (err) {
    console.error('❌ Serverless handler error:', err);
    res.status(500).json({ status: 'error', message: (err as Error).message });
  }
}
