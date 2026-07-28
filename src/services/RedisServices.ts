import redis from "../config/redis";
import fs from "fs";
import path from "path";

class RedisService {
    private reserveStockLuaScript: string;

    constructor() {
        // Cache Lua script in memory on initialization to avoid I/O bottlenecks during concurrent requests
        const scriptPath = path.join(__dirname, "../lua/reserveStock.lua");
        if (fs.existsSync(scriptPath)) {
            this.reserveStockLuaScript = fs.readFileSync(scriptPath, "utf8");
        } else {
            // Fallback for root relative path
            this.reserveStockLuaScript = fs.readFileSync("./src/lua/reserveStock.lua", "utf8");
        }
    }

    /**
     * Atomically reserves stock using Redis Lua script
     */
    async reserveStock(
        productId: string,
        userId: string,
        cartId: string,
        quantity: number,
        expirySeconds: number = 300
    ): Promise<number> {
        const reservationData = JSON.stringify({
            productId,
            userId,
            cartId,
            quantity,
            createdAt: new Date().toISOString()
        });

        const result = await redis.eval(
            this.reserveStockLuaScript,
            2,
            `stock:product:${productId}`,
            `reservation:user:${userId}`,
            quantity.toString(),
            reservationData,
            expirySeconds.toString()
        );

        return result as number;
    }

    /**
     * Seed stock into Redis for flash sale initialization
     */
    async seedStock(productId: string, quantity: number): Promise<void> {
        await redis.set(`stock:product:${productId}`, quantity.toString());
    }

    /**
     * Fetch active stock level from Redis
     */
    async getStock(productId: string): Promise<number | null> {
        const val = await redis.get(`stock:product:${productId}`);
        return val !== null ? parseInt(val, 10) : null;
    }

    /**
     * Retrieve active reservation data for a user
     */
    async getReservation(userId: string): Promise<any | null> {
        const raw = await redis.get(`reservation:user:${userId}`);
        return raw ? JSON.parse(raw) : null;
    }

    /**
     * Explicitly delete user reservation in Redis upon order completion or cancellation
     */
    async deleteReservation(userId: string): Promise<void> {
        await redis.del(`reservation:user:${userId}`);
    }

    /**
     * Atomically release stock back to Redis if reservation is cancelled or checkout fails
     */
    async releaseStock(productId: string, quantity: number): Promise<void> {
        await redis.incrby(`stock:product:${productId}`, quantity);
    }

    /**
     * Product details caching methods (Section B requirement)
     */
    async setProductCache(productId: string, productData: any, ttlSeconds: number = 3600): Promise<void> {
        await redis.set(`cache:product:${productId}`, JSON.stringify(productData), "EX", ttlSeconds);
    }

    async getProductCache(productId: string): Promise<any | null> {
        const raw = await redis.get(`cache:product:${productId}`);
        return raw ? JSON.parse(raw) : null;
    }

    async invalidateProductCache(productId: string): Promise<void> {
        await redis.del(`cache:product:${productId}`);
    }
}

export default new RedisService();