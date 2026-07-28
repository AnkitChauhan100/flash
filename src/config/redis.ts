import Redis from "ioredis";

const redis = new Redis({
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT)
});

redis.on("connect", () => {
    console.log("Redis Connected");
});

redis.on("error", err => {
    console.log(err);
});

export default redis;