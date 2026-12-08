const fs = require("node:fs/promises");
const path = require("node:path");

const REPOSITORIES = [
  "withastro/astro",
  "conventional-changelog/commitlint",
  "bejamas/data-slot",
];

const CACHE_PATH = path.join(process.cwd(), ".cache", "github-stars.json");
const CACHE_VERSION = 2;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;

async function readCache() {
  try {
    return JSON.parse(await fs.readFile(CACHE_PATH, "utf8"));
  } catch {
    return null;
  }
}

async function writeCache(data) {
  try {
    await fs.mkdir(path.dirname(CACHE_PATH), { recursive: true });
    await fs.writeFile(CACHE_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.warn(`[github] Could not write repository cache: ${err.message}`);
  }
}

function normalizeRepo(value) {
  if (typeof value === "number") {
    return { stars: value };
  }
  if (value && typeof value === "object" && typeof value.stars === "number") {
    return value;
  }
  return null;
}

async function fetchRepository(repository) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ajth.in-build",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const response = await fetch(`https://api.github.com/repos/${repository}`, {
    headers,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  if (typeof data.stargazers_count !== "number") {
    throw new Error("Response did not include stargazers_count");
  }

  const license = data.license?.spdx_id;
  return {
    repository,
    stars: data.stargazers_count,
    forks: data.forks_count || 0,
    language: data.language || null,
    license: license && license !== "NOASSERTION" ? license : null,
    description: data.description || null,
    archived: Boolean(data.archived),
  };
}

module.exports = async function () {
  const cached = await readCache();
  const cachedRepos = {};

  for (const repository of REPOSITORIES) {
    const repo = normalizeRepo(cached?.repos?.[repository]);
    if (repo) {
      cachedRepos[repository] = repo;
    }
  }

  const hasAllCachedRepos = REPOSITORIES.every(
    (repository) => cachedRepos[repository]
  );
  const cacheIsFresh =
    cached?.version === CACHE_VERSION &&
    hasAllCachedRepos &&
    cached.updatedAt &&
    Date.now() - Date.parse(cached.updatedAt) < CACHE_TTL_MS;

  if (cacheIsFresh) {
    return cached;
  }

  const results = await Promise.allSettled(
    REPOSITORIES.map((repository) => fetchRepository(repository))
  );

  const repos = { ...cachedRepos };
  let successfulRequests = 0;
  const failures = [];

  for (const result of results) {
    if (result.status === "fulfilled") {
      const { repository, ...metadata } = result.value;
      repos[repository] = metadata;
      successfulRequests += 1;
    } else {
      failures.push(result.reason?.message || String(result.reason));
    }
  }

  if (failures.length > 0) {
    console.warn(
      `[github] Repository lookup failed for ${failures.length} repository/repositories; rendering with cached values where available. ${failures.join("; ")}`
    );
  }

  const data = {
    version: CACHE_VERSION,
    updatedAt: successfulRequests > 0 ? new Date().toISOString() : cached?.updatedAt || null,
    repos,
  };

  if (successfulRequests > 0) {
    await writeCache(data);
  }

  return data;
};
