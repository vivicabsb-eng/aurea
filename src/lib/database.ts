/* eslint-disable @typescript-eslint/no-explicit-any */
import { Redis } from '@upstash/redis';

let redisInstance: Redis | null = null;

/**
 * Initializes and returns the Upstash Redis client.
 * Returns null if environment variables are missing (local development fallback).
 */
export function getRedis() {
    if (redisInstance) return redisInstance;

    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
        return null;
    }

    try {
        redisInstance = new Redis({
            url: url,
            token: token,
        });
        return redisInstance;
    } catch (e) {
        console.error('[Database] Failed to initialize Redis:', e);
        return null;
    }
}

/**
 * Generic KV store interface that abstracts whether we are using Redis or Local JSON.
 * This allows the application to stay functional in both environments.
 */
export const db = {
    async get<T>(key: string): Promise<T | null> {
        const redis = getRedis();
        if (redis) {
            try {
                return await redis.get<T>(key);
            } catch (e) {
                console.error(`[Database] Redis GET error for ${key}:`, e);
                return null;
            }
        }
        return null; // Local persistence is handled by specific library logic (fs)
    },

    async set(key: string, value: any, opts?: { ex?: number }) {
        const redis = getRedis();
        if (redis) {
            try {
                if (opts?.ex) {
                    await redis.set(key, value, { ex: opts.ex });
                } else {
                    await redis.set(key, value);
                }
                return true;
            } catch (e) {
                console.error(`[Database] Redis SET error for ${key}:`, e);
                return false;
            }
        }
        return false;
    },

    async del(key: string) {
        const redis = getRedis();
        if (redis) {
            try {
                await redis.del(key);
                return true;
            } catch (e) {
                console.error(`[Database] Redis DEL error for ${key}:`, e);
                return false;
            }
        }
        return false;
    },

    async list(match: string): Promise<string[]> {
        const redis = getRedis();
        if (redis) {
            try {
                // For Upstash/Redis, we use scan or keys (keys is usually fine for small datasets)
                return await redis.keys(match);
            } catch (e) {
                console.error(`[Database] Redis KEYS error for ${match}:`, e);
                return [];
            }
        }
        return [];
    }
};
