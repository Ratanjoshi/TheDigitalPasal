// REDIS EXCLUSION
// const redis = require("../../configs/redis");
const Redlock = require("redlock");
const { LOCK_TTL } = require("../../constants/time-constant");

const lockClient = new Redlock([redis], {
  retryCount: 10,
  retryDelay: 200,
  retryJitter: 200,
});
const withLock = async (lockKey, fn) => {
  let lock;
  try {
    lock = await lockClient.acquire([lockKey], LOCK_TTL);
    return await fn();
  } catch (e) {
    throw e;
  } finally {
    if (lock) {
      await lockClient
        .unlock(lock)
        .catch((err) => console.error("Lock release error:", err));
    }
  }
};

module.exports = { withLock, lockClient };
