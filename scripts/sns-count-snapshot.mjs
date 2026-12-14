// Read incoming SNS responses independently of fetching, and construct
// the exact snapshot values the homepage uses.
const SNS_INSTAGRAM_METRICS = ["media_count", "views_30d", "non_follower_pct", "reach_30d", "saves_30d"];
const SNAPSHOT_NUMBER_KEYS = ["total", ...SNS_INSTAGRAM_METRICS, "site_views_28d"];
const BREAKDOWN_KEYS = ["instagram", "youtube", "threads", "x", "tiktok"];

// The secondary Instagram account counts towards the total, but is not
// shown in the per-network breakdown.
const FLAT_FOLLOWER_FIELDS = {
  instagram: ["instagram", "freddiefujiwara"],
  instagram_anemone: ["instagram", "anemone_cancer"],
  threads: ["threads", "followers"],
  youtube: ["youtube", "subscribers"],
  x: ["x", "followers"],
  tiktok: ["tiktok", "followers"],
};
const SNS_COUNT_KEYS = Object.keys(FLAT_FOLLOWER_FIELDS);
const isObject = (value) => value && typeof value === "object";
const isFiniteNumber = (value) => typeof value === "number" && Number.isFinite(value);
const numberOrNull = (value) => (isFiniteNumber(value) ? value : null);

const flatFollowerCount = (data, key) => {
  const [network, field] = FLAT_FOLLOWER_FIELDS[key];
  const section = data[network];
  return isObject(section) ? numberOrNull(section[field]) : null;
};

const sumCounts = (counts) => {
  let sum = 0;
  let seen = false;
  for (const count of counts) {
    if (isFiniteNumber(count)) {
      sum += count;
      seen = true;
    }
  }
  return seen ? sum : null;
};

const extractInstagramMetrics = (data) => {
  const candidates = [data.instagram, isObject(data.counts) ? data.counts.instagram : null]
    .filter(isObject);
  return Object.fromEntries(SNS_INSTAGRAM_METRICS.map((key) => {
    for (const source of candidates) {
      if (isFiniteNumber(source[key])) return [key, source[key]];
    }
    return [key, null];
  }));
};

const followersBreakdown = (data) => {
  const breakdown = Object.fromEntries(
    BREAKDOWN_KEYS.map((key) => [key, flatFollowerCount(data, key)]),
  );
  return Object.values(breakdown).some((count) => count !== null) ? breakdown : null;
};

export const normalizeSnsCounts = (data) => {
  if (!data || data.ok !== true) throw new Error("Malformed sns_counts response");

  // Prefer a ready-made total, then legacy numeric counts, then the
  // current nested per-network fields. Never mix the layouts in one sum.
  const legacyCounts = () => isObject(data.counts)
    ? sumCounts(SNS_COUNT_KEYS.map((key) => data.counts[key]))
    : null;
  const total = numberOrNull(data.total) ?? legacyCounts() ??
    sumCounts(SNS_COUNT_KEYS.map((key) => flatFollowerCount(data, key)));
  if (total === null) throw new Error("Malformed sns_counts response");

  return {
    total,
    ...extractInstagramMetrics(data),
    site_views_28d: numberOrNull(data.site_views_28d),
    followers_breakdown: followersBreakdown(data),
    updated_at: [data.fetched_at, data.updated_at, data.collected_at]
      .find((value) => typeof value === "string") ?? null,
  };
};

export const buildSnsCountValues = (payload) => {
  const values = { total: payload.total };
  for (const key of [...SNS_INSTAGRAM_METRICS, "site_views_28d"]) {
    if (isFiniteNumber(payload[key])) values[key] = payload[key];
  }
  if (payload.followers_breakdown) values.followers_breakdown = payload.followers_breakdown;
  return values;
};

const breakdownOf = (obj) =>
  obj && typeof obj.followers_breakdown === "object" ? obj.followers_breakdown : null;

export const hasSameSnsCountValues = (previous, next) => {
  if (previous === null) return false;
  const beforeBreakdown = breakdownOf(previous);
  const afterBreakdown = breakdownOf(next);
  const breakdownUnchanged =
    (beforeBreakdown === null && afterBreakdown === null) ||
    (beforeBreakdown !== null &&
      afterBreakdown !== null &&
      BREAKDOWN_KEYS.every((key) => (beforeBreakdown[key] ?? null) === (afterBreakdown[key] ?? null)));
  return breakdownUnchanged &&
    SNAPSHOT_NUMBER_KEYS.every((key) => (previous[key] ?? null) === (next[key] ?? null));
};
