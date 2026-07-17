import AsyncStorage from "@react-native-async-storage/async-storage";

const CACHE_PREFIX = "@AviTracker:cache:";
const QUEUE_KEY = "@AviTracker:syncQueue";
const STATUS_KEY = "@AviTracker:offlineStatus";

const CACHEABLE_RESOURCES = [
  "lots",
  "especes",
  "races",
  "ventes",
  "depenses",
  "pertes",
  "traitements",
  "vaccinations",
  "notifications",
];

const FULL_SYNC_ENDPOINTS = [
  "/lots",
  "/especes",
  "/races",
  "/ventes",
  "/depenses",
  "/pertes",
  "/traitements",
  "/vaccinations",
  "/notifications",
];

let listeners = [];
let syncRunning = false;

const nowIso = () => new Date().toISOString();

const normalizeUrl = (url = "") => {
  if (!url) return "";
  const withoutBase = url.replace(/^https?:\/\/[^/]+\/api/i, "");
  const clean = withoutBase.split("?")[0];
  return clean.startsWith("/") ? clean : `/${clean}`;
};

const getResourceFromUrl = (url = "") => {
  const [resource] = normalizeUrl(url).split("/").filter(Boolean);
  return resource || "";
};

const getIdFromUrl = (url = "") => {
  const parts = normalizeUrl(url).split("/").filter(Boolean);
  return parts.length > 1 && parts[1] !== "summary" ? parts[1] : null;
};

const isCacheableUrl = (url = "") =>
  CACHEABLE_RESOURCES.includes(getResourceFromUrl(url));

const cacheKey = (url = "") => `${CACHE_PREFIX}${normalizeUrl(url)}`;

const isRecoverableError = (error) => {
  if (!error.response) return true;
  return error.code === "ECONNABORTED" || Number(error.response.status) >= 500;
};

const getOfflineReason = (error) => {
  if (!error.response) {
    return "offline";
  }

  return "backend_unavailable";
};

const readJson = async (key, fallback) => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
};

const writeJson = async (key, value) => {
  await AsyncStorage.setItem(key, JSON.stringify(value));
};

const emitStatus = async (status) => {
  const nextStatus = {
    mode: "online",
    fromCache: false,
    pendingCount: 0,
    lastSyncAt: null,
    ...status,
  };

  await writeJson(STATUS_KEY, nextStatus);
  listeners.forEach((listener) => listener(nextStatus));
};

export const subscribeOfflineStatus = (listener) => {
  listeners.push(listener);

  readJson(STATUS_KEY, null).then((status) => {
    if (status) listener(status);
  });

  return () => {
    listeners = listeners.filter((item) => item !== listener);
  };
};

export const getSyncQueue = () => readJson(QUEUE_KEY, []);

const setSyncQueue = async (queue) => {
  await writeJson(QUEUE_KEY, queue);
  await emitStatus({ pendingCount: queue.filter((item) => item.status === "pending").length });
};

const saveCache = async (url, data) => {
  if (!isCacheableUrl(url)) return;

  await writeJson(cacheKey(url), {
    data,
    syncedAt: nowIso(),
  });
};

export const getCachedData = async (url) => {
  const cached = await readJson(cacheKey(url), null);
  return cached?.data;
};

const createTempId = () => `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const updateCollectionCache = async ({ method, url, data }) => {
  const resource = getResourceFromUrl(url);
  const id = getIdFromUrl(url);
  const collectionUrl = `/${resource}`;
  const cached = await readJson(cacheKey(collectionUrl), null);

  if (!cached || !Array.isArray(cached.data)) return;

  let nextData = cached.data;

  if (method === "post") {
    const localItem = {
      ...data,
      id: data?.id || createTempId(),
      _offline: true,
      _syncStatus: "pending",
    };
    nextData = [localItem, ...cached.data];
  }

  if (method === "put" && id) {
    nextData = cached.data.map((item) =>
      String(item.id ?? item._id ?? item.lot_id) === String(id)
        ? { ...item, ...data, id: item.id ?? id, _offline: true, _syncStatus: "pending" }
        : item
    );
  }

  if (method === "delete" && id) {
    nextData = cached.data.filter(
      (item) => String(item.id ?? item._id ?? item.lot_id) !== String(id)
    );
  }

  await writeJson(cacheKey(collectionUrl), {
    ...cached,
    data: nextData,
    updatedLocallyAt: nowIso(),
  });
};

const enqueueOperation = async ({ method, url, data }) => {
  const queue = await getSyncQueue();
  const item = {
    id: createTempId(),
    action: method.toUpperCase(),
    resource: getResourceFromUrl(url),
    url: normalizeUrl(url),
    data,
    status: "pending",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  await setSyncQueue([...queue, item]);
  return item;
};

export const attachOfflineInterceptors = (api) => {
  api.interceptors.response.use(
    async (response) => {
      if (response.config?.method?.toLowerCase() === "get") {
        await saveCache(response.config.url, response.data);
        await emitStatus({
          mode: "online",
          fromCache: false,
          lastSyncAt: nowIso(),
        });
      }

      return response;
    },
    async (error) => {
      const config = error.config || {};
      const method = (config.method || "get").toLowerCase();
      const url = config.url || "";

      if (config.skipOfflineQueue) {
        return Promise.reject(error);
      }

      if (!isCacheableUrl(url) || !isRecoverableError(error)) {
        return Promise.reject(error);
      }

      const mode = getOfflineReason(error);

      if (method === "get") {
        const cached = await getCachedData(url);

        if (cached !== undefined) {
          await emitStatus({ mode, fromCache: true });
          return {
            data: cached,
            status: 200,
            statusText: "OK (cache)",
            headers: {},
            config,
            request: error.request,
            fromCache: true,
          };
        }

        await emitStatus({ mode, fromCache: false });
        return Promise.reject(error);
      }

      if (["post", "put", "delete"].includes(method)) {
        let data = config.data;

        if (typeof config.data === "string") {
          try {
            data = JSON.parse(config.data || "{}");
          } catch (parseError) {
            data = {};
          }
        }

        const operation = await enqueueOperation({ method, url, data });
        await updateCollectionCache({ method, url, data });
        await emitStatus({ mode, fromCache: true });

        return {
          data: {
            ...data,
            id: data?.id || operation.id,
            _offline: true,
            _syncStatus: "pending",
          },
          status: 202,
          statusText: "Accepted offline",
          headers: {},
          config,
          request: error.request,
          offlineQueued: true,
        };
      }

      return Promise.reject(error);
    }
  );
};

export const syncPendingOperations = async (api) => {
  if (syncRunning) return;

  syncRunning = true;
  let queue = await getSyncQueue();

  try {
    for (const operation of queue.filter((item) => item.status === "pending" || item.status === "failed")) {
      queue = queue.map((item) =>
        item.id === operation.id ? { ...item, status: "syncing", updatedAt: nowIso() } : item
      );
      await setSyncQueue(queue);

      try {
        const method = operation.action.toLowerCase();
        await api.request({
          method,
          url: operation.url,
          data: operation.data,
          skipOfflineQueue: true,
        });

        queue = queue.filter((item) => item.id !== operation.id);
        await setSyncQueue(queue);
      } catch (error) {
        queue = queue.map((item) =>
          item.id === operation.id
            ? { ...item, status: "failed", error: error.response?.data || error.message, updatedAt: nowIso() }
            : item
        );
        await setSyncQueue(queue);
        break;
      }
    }
  } finally {
    syncRunning = false;
  }
};

export const syncAllData = async (api) => {
  await syncPendingOperations(api);

  const results = await Promise.allSettled(
    FULL_SYNC_ENDPOINTS.map((endpoint) => api.get(endpoint))
  );

  const hasFailure = results.some(
    (result) => result.status === "rejected" && isRecoverableError(result.reason)
  );

  await emitStatus({
    mode: hasFailure ? "backend_unavailable" : "online",
    fromCache: hasFailure,
    lastSyncAt: hasFailure ? null : nowIso(),
  });

  return results;
};

export const startAutoSync = (api) => {
  const intervalId = setInterval(() => {
    syncAllData(api).catch(() => {});
  }, 30000);

  return () => clearInterval(intervalId);
};
