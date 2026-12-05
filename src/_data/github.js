const fs = require("node:fs/promises");
const path = require("node:path");

const REPOSITORIES = [
  "withastro/astro",
  "conventional-changelog/commitlint",
  "bejamas/data-slot",
];

const CACHE_PATH = path.join(process.cwd(), ".cache", "github-stars.json");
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
    console.warn(`[github] Could not write star cache: ${err.message}`);
  }
}

async function fetchStars(repository) {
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

  return data.stargazers_count;
}

module.exports = async function () {
  const cached = await readCache();
  const hasAllCachedStars =
    cached?.repos &&
    REPOSITORIES.every((repository) => typeof cached.repos[repository] === "number");
  const cacheIsFresh =
    hasAllCachedStars &&
    cached.updatedAt &&
    Date.now() - Date.parse(cached.updatedAt) < CACHE_TTL_MS;

  if (cacheIsFresh) {
    return cached;
  }

  const results = await Promise.allSettled(
    REPOSITORIES.map(async (repository) => ({
      repository,
      stars: await fetchStars(repository),
    }))
  );

  const repos = { ...(cached?.repos || {}) };
  let successfulRequests = 0;
  const failures = [];

  for (const result of results) {
    if (result.status === "fulfilled") {
      repos[result.value.repository] = result.value.stars;
      successfulRequests += 1;
    } else {
      failures.push(result.reason.message);
    }
  }

  if (failures.length > 0) {
    console.warn(
      `[github] Star lookup failed for ${failures.length} repository/repositories; rendering without those values. ${failures.join("; ")}`
    );
  }

  const data = {
    updatedAt: successfulRequests > 0 ? new Date().toISOString() : cached?.updatedAt || null,
    repos,
  };

  if (successfulRequests > 0) {
    await writeCache(data);
  }

  return data;
};
