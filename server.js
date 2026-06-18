const http = require("node:http");
const Redis = require("ioredis");

const port = Number.parseInt(process.env.PORT || "8080", 10);
const counterKey = process.env.REDIS_COUNTER_KEY || "hello_world_visitors";

function parseSentinels(value) {
  return (value || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [host, portValue] = entry.split(":");
      return { host, port: Number.parseInt(portValue || "26379", 10) };
    });
}

const sentinelHosts = parseSentinels(process.env.REDIS_SENTINELS);
const redis =
  sentinelHosts.length > 0
    ? new Redis({
        sentinels: sentinelHosts,
        name: process.env.REDIS_MASTER_NAME || "mymaster",
        password: process.env.REDIS_PASSWORD,
        sentinelPassword: process.env.REDIS_PASSWORD,
        enableReadyCheck: true,
        maxRetriesPerRequest: 2,
      })
    : null;

function writeText(res, statusCode, body) {
  res.writeHead(statusCode, { "content-type": "text/plain; charset=utf-8" });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  if (req.url === "/healthz") {
    writeText(res, 200, "ok\n");
    return;
  }

  if (req.url === "/readyz") {
    if (!redis) {
      writeText(res, 503, "redis not configured\n");
      return;
    }

    try {
      await redis.ping();
      writeText(res, 200, "ready\n");
    } catch (error) {
      console.error("redis readiness check failed", error);
      writeText(res, 503, "redis unavailable\n");
    }
    return;
  }

  if (req.url === "/") {
    if (!redis) {
      writeText(res, 503, "redis not configured\n");
      return;
    }

    try {
      const visitorCount = await redis.incr(counterKey);
      writeText(
        res,
        200,
        `Hello visitor. You are the ${visitorCount}'th visitor to this page\n`,
      );
    } catch (error) {
      console.error("failed to increment visitor counter", error);
      writeText(res, 503, "redis unavailable\n");
    }
    return;
  }

  writeText(res, 404, "not found\n");
});

server.listen(port, "0.0.0.0", () => {
  console.log(`hello-world listening on ${port}`);
});
