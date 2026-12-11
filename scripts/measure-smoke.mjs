// Morning smoke measurements: times the static pages, the
// pinned blog articles and the GAS endpoints, then POSTs the
// batch to the social-gas record inlet (action=record_smoke),
// which appends it to the history spreadsheet's smoke_records
// tab. Run by the Production smoke workflow after the
// Playwright checks. The run exits non-zero when anything
// measured is abnormal — or when the batch could not be
// recorded — so the workflow run itself is the alarm, and the
// sheet is the trend record. This replaces the agent-run
// morning check (retired once recordings were landing here).
//
// Environment:
//   SMOKE_RECORD_TOKEN - the inlet token (a repository secret;
//     the same value as the GAS Script Property). Without it
//     the measurements still run and judge, but nothing is
//     recorded and the run fails on that ground alone — a
//     silently unrecorded morning is what this design exists
//     to avoid.
//   SMOKE_NO_POST=1 - measure and judge only (local checks).
//   SMOKE_RESULTS_FILE - when set, the measured batch is also
//     written to this path as JSON, for the trend recorder
//     (scripts/record-smoke-trend.mjs). A failed write fails
//     the run: a morning whose trend line silently never lands
//     is the same failure as an unrecorded one.

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const GAS = (id) => `https://script.google.com/macros/s/${id}/exec`;
const BLOG_PROD = GAS(
  "AKfycbydcnw4yt5K8lz8Wf0PCbG6Q9yD3jf1W2lsGucOor2KII7duJr7qevcMiwNHJTe8GZH",
);
// The social-gas production deployment (the same /exec the
// /social front reads): home of the record inlet.
export const RECORD_URL = GAS(
  "AKfycbypis7IqAtM2u0_h7ysiZ5UgztUEwNYJ1zPMnr8IbTBXiyfiapfRMtD_9CxVpc5G8YVzQ",
);

export const SLOW_MS = 10_000;
export const FETCH_TIMEOUT_MS = 30_000;

export const TARGETS = [
  // The top page itself (the only fully static page left; the
  // former static article pages are redirect stubs now).
  { target: "top", kind: "page", url: "https://freddiefujiwara.com/" },
  // The four long-lived blog articles that used to be static
  // pages: their ?id= answers are the ones whose cache
  // regenerations used to spike past ten seconds.
  {
    target: "article-map",
    kind: "article",
    url: `${BLOG_PROD}?id=1bNigXcTT-1LSXjUYAlfFQuJPX6U7U3ELeWAfG5XIb58`,
  },
  {
    target: "article-bucket",
    kind: "article",
    url: `${BLOG_PROD}?id=1WPrZI3RqXZcBIrVfrvY7Qn6AF-pFBHdNWXcK7PIwokM`,
  },
  {
    target: "article-stuff",
    kind: "article",
    url: `${BLOG_PROD}?id=1tn5P1vB1jnKHSay_FC2AEtNxH0gQZ3_jffRnHuz4YpM`,
  },
  {
    target: "article-music",
    kind: "article",
    url: `${BLOG_PROD}?id=1V7cXplHKbsT48EhLarl-SPHfDV-lSEafEId2OMgExkg`,
  },
  // The GAS endpoints: every web-app GAS production deployment,
  // plus the staging deployments whose IDs are public in the
  // frontends. A JSON
  // answer means the web app is authorized and serving; an
  // HTML answer is the sign-in / Access Denied page of a
  // lapsed authorization. alarm's {"ok":false,...} and
  // health/asset's {"status":401,...} are JSON and therefore
  // normal, exactly as the retired check read them.
  { target: "blog-prod", kind: "endpoint", url: BLOG_PROD },
  {
    target: "blog-staging",
    kind: "endpoint",
    url: GAS("AKfycbxjBvowI9VBP4wIn_OpGolXW-pVZxKhigby68gGuplNGdyYPcn9GEcFYZhPzGJ9ipJK"),
  },
  {
    target: "list-prod",
    kind: "endpoint",
    url: GAS("AKfycbwUMhAHJDzp_mtR12fbHJlzNTptpSH78LNJAr9i9SXBdn_BUAwWJTtb1g"),
  },
  {
    target: "list-staging",
    kind: "endpoint",
    url: GAS("AKfycbwtdRN75mh4OlKQXM_JQlIRoO7OdB4BxtATgsnD0tnTUT2B02HUewbsd2cecycmUi1f"),
  },
  {
    target: "tweet-prod",
    kind: "endpoint",
    url: GAS("AKfycbzuui1RIL3ZqOiYPC5KiLUvp165u-rf9jT5XmQrdW9rgpEoqaTSQmbyCW31O9is6i-X"),
  },
  {
    target: "tweet-staging",
    kind: "endpoint",
    url: GAS("AKfycbzzDOks_JT7YtfWufq15ERqQHqd1144s23YNa0-ZsFPnjOwAn_v_-m0kRVqAlKsGcKNug"),
  },
  {
    target: "alarm-prod",
    kind: "endpoint",
    url: GAS("AKfycbyGtgeNC_rHFxPvSj7XjO5GdM6awoqlxJ7PDmfcadghjZshQ8Y"),
  },
  {
    target: "alarm-staging",
    kind: "endpoint",
    url: GAS("AKfycbww5dt-zvQcTCEqGYwypbpJkafRSWo40XJAx4ZhNgi37VD3zsLYVP5Pf6aFShZXhMM"),
  },
  {
    target: "health-prod",
    kind: "endpoint",
    url: GAS("AKfycbxGka-swbhzKbZsVUVzCbIpFHkkBf1Wr8DDsyBsHJtWhZv0LLWjlMqOSQbHHP2Cc3-O"),
  },
  {
    target: "health-staging",
    kind: "endpoint",
    url: GAS("AKfycbxnOtsPnn7_DXU-WsgKCxSlFcOvK0xO0IoTx1i3gNkMNMQ8duaMa0fyeSW_dDaZE3pv"),
  },
  {
    target: "asset-prod",
    kind: "endpoint",
    url: GAS("AKfycbxjQAp6rtSCUTz4T5J96_-zCs9Vrae-7uhZXY7ZIukOZP5fs_HIf44aOAfcN3XfPkis"),
  },
  {
    target: "asset-staging",
    kind: "endpoint",
    url: GAS("AKfycbwaNgQjqAJCOKt8ReWAE6uhEZzEBuRRsnRbRFsa16RpVQSs6KSRVCPNZnalOXZWy0CE"),
  },  { target: "ai-prod", kind: "endpoint", url: GAS("AKfycbzns3Aa8ZA-cZWVIdHquFsP3oSyV9PHhbDr0pe-lGu0iPStYp_I9nY_T2Ubol31Fzc-LQ") },
  { target: "gmail-prod", kind: "endpoint", url: GAS("AKfycbz9SmhnvCcAfgLjYpV_pLbDcMMzVVkpeJv_Camk88h9JeucgRKxfESTfrWbcJQ9Qydc") },
  { target: "gmail-staging", kind: "endpoint", url: GAS("AKfycbyHWWeIjv6FjcQtxoHXPB1oYNxEv8o-Wu2Z4kuSQU1QU1ldsavN5_BfiI-aiTcmjRic1g") },
  { target: "tasks-prod", kind: "endpoint", url: GAS("AKfycbxoDVx-jHOuNLfZbZ01ebGKOMpzUHrJFH8OXte_l6HDPM5TJ00R-t96CObME33JHtzjXQ") },
  { target: "tasks-staging", kind: "endpoint", url: GAS("AKfycbxexIDPAXPtny9KaXJyzqZUPgCJmZJSmRsz4il80SPaRwz7XnWRgScN2GPBuhnLiEaC-Q") },
  { target: "reader-prod", kind: "endpoint", url: GAS("AKfycbz-0BmbGrFsfaI9vkVsvc-f_69iq0HIfJMluS_H_SXpUnLxlU6lvYkDgmZpIvw1IpwB") },
  { target: "reader-staging", kind: "endpoint", url: GAS("AKfycby2r64n2e4WEdp3mG1FedQdUNX7mibracceYzN-aZj54ErWV_qtMEKqrYOcSMu1oa8qtA") },
  { target: "xuexi-prod", kind: "endpoint", url: GAS("AKfycbzF6pjmKb_NmegiM9nAqm5FIt4B_o-lyoDoFNGz0xwETqUIkROAhfkzyljmbI-0fLgRzw") },
  { target: "music-prod", kind: "endpoint", url: GAS("AKfycbzhGqDJUY9qoyHx81sUiV2SSBAR1XzMQxdnqx-guYpIwhHikt8WlaN21PHcL9NkJA-Mbg") },
  { target: "music-staging", kind: "endpoint", url: GAS("AKfycbxy4MH-lBmB5DYHk_Gcijqf-lJHV4kt24qKUCq7eH2c99kIYlxPjhMGh8PfvZs1wT6O") },
  { target: "social-prod", kind: "endpoint", url: GAS("AKfycbypis7IqAtM2u0_h7ysiZ5UgztUEwNYJ1zPMnr8IbTBXiyfiapfRMtD_9CxVpc5G8YVzQ") },
  { target: "social-staging", kind: "endpoint", url: GAS("AKfycbyRCLUuKbRElDdlUc0Rqh6Qxdfxd5R8hICpRe-keEyGCe1z-mC9gfN798MlXfQgY8kw") },
  { target: "bucket-prod", kind: "endpoint", url: GAS("AKfycbwUF0Lt3OG5kE0IqTyrkciEcUFIXZULI7aM-xJtR_4nrvqOSlIOVKADtFolAvSwFko6Vw") },
  { target: "bucket-staging", kind: "endpoint", url: GAS("AKfycbylntjD8K8_9bIHFy2edMYYXoufciAFL5uxKcGiHuqKujif8nGoWu7HKoXG7t2p-Lcg") },
  { target: "air-condition-prod", kind: "endpoint-text", url: GAS("AKfycbz61Wl_rfwYOuZ0z2z9qeegnIsanQeu6oI3Q3K5gX66Hgroaoz2z466ck9xMSvBfHpwUQ") },
  { target: "groq-prod", kind: "endpoint", url: GAS("AKfycbzCuadMRvTEB_iNYUV6TdvGQjjN8ntmJr-2YzLY71h7y-hyIiBCz5eBzvAR9N-wgTX02w") },
  { target: "ogp-png-prod", kind: "endpoint", url: GAS("AKfycbzbMAKxkzHlwN8SY7ygJA34xYESMNNdkGNt8vv1XMcZSksgHsUwOxCCdP-wgg6fv7M") },
  { target: "time-table-prod", kind: "endpoint", url: GAS("AKfycbx3ieeSBJbTF27aEd49BQAnwlGjuk8Juk93SxTb5T2kmJymHeYlJLORzOCEXMMut3yEtQ") },
  { target: "url-fetch-prod", kind: "endpoint", url: GAS("AKfycbx6iFGnB5EaSVedN5mk8F1L0iO9orwZZiOz_2m6wIRzHA1XsU555ib0Ex2LMCR1nLOvhw") },
  { target: "calendar-prod", kind: "endpoint", url: GAS("AKfycbxea2lc1nqscxI3GbdCSTy9PhGmOR3Tggd5uM1u3BwSTP97dznAH79JC3Z6WI5vrgWG2w") },
  { target: "ogp-api-prod", kind: "endpoint", url: GAS("AKfycbxNrWoxEYKlv7X86hSB6YPO9FlV6JJA9sfBawSJ5Y5naxY_g09YThj1rrBl4HnWvcPQjQ") },
  { target: "weather-prod", kind: "endpoint", url: GAS("AKfycby0-E1ZmOIA8Y1hG5YtRj2DDqTFxi1oAgN35jLYSBOyT8m4L9FY9uqOMRuDw_pJcgKIRQ") },
];

// An endpoint is healthy when its body parses as JSON; the
// Apps Script sign-in and Access Denied pages are HTML.
export const isJsonBody = (text) => {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
};

// The one judgement per kind, mirroring the retired check:
// endpoints are judged on the JSON/HTML distinction alone,
// pages and articles on status and the ten-second line. A
// failed fetch (status/ms null) is always abnormal.
export const judgeResult = ({ kind, status, ms, body }) => {
  if (status == null || ms == null) {
    return false;
  }
  if (kind === "endpoint") {
    return isJsonBody(body);
  }
  if (kind === "endpoint-text") {
    // air-condition-gas answers a bare GET with plain text
    // ("NG"); only the HTML sign-in / Access Denied page of a
    // lapsed authorization is abnormal.
    const text = (body || "").trim();
    return text !== "" && !text.startsWith("<");
  }
  return status === 200 && ms <= SLOW_MS;
};

// Times one target and shapes its record for the inlet:
// { target, kind, ms, ok } — ms is null when the fetch failed
// (the sheet stores that as a blank). A thrown fetch is
// retried once: a single transient network failure must not
// read as an outage, while a completed response — however
// slow or wrong — is judged as it stands.
export const measureOne = async (target, fetchImpl = fetch) => {
  for (let attempt = 0; attempt < 2; attempt++) {
    const started = performance.now();
    try {
      const res = await fetchImpl(target.url, {
        redirect: "follow",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      const body = await res.text();
      const ms = Math.round(performance.now() - started);
      return {
        target: target.target,
        kind: target.kind,
        ms,
        ok: judgeResult({ kind: target.kind, status: res.status, ms, body }),
      };
    } catch {
      // fall through to the one retry, then to the failure record
    }
  }
  return { target: target.target, kind: target.kind, ms: null, ok: false };
};

// POSTs one batch to the record inlet; true only when the
// inlet answered ok:true (a wrong or unset token answers
// ok:false, which must fail the run, not pass silently).
export const postRecords = async (records, token, fetchImpl = fetch) => {
  const res = await fetchImpl(RECORD_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "record_smoke", token, records }),
    redirect: "follow",
  });
  const data = await res.json().catch(() => null);
  return Boolean(data && data.ok);
};

// Writes the measured batch as JSON for the trend recorder:
// { recordedAt, results } — the recorder needs the per-target
// timings and judgements, which the sheet records flatten away.
export const writeResultsFile = async (results, filePath, now = new Date()) => {
  const payload = { recordedAt: now.toISOString(), results };
  await writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`);
};

export const run = async ({
  fetchImpl = fetch,
  env = process.env,
  log = console.log,
} = {}) => {
  const results = [];
  for (const target of TARGETS) {
    results.push(await measureOne(target, fetchImpl));
  }
  for (const r of results) {
    log(`${r.ok ? "ok" : "NG"} ${r.target} ${r.ms == null ? "-" : `${r.ms}ms`}`);
  }
  let resultsWritten = !env.SMOKE_RESULTS_FILE;
  if (env.SMOKE_RESULTS_FILE) {
    try {
      await writeResultsFile(results, env.SMOKE_RESULTS_FILE);
      resultsWritten = true;
      log(`results written to ${env.SMOKE_RESULTS_FILE}`);
    } catch {
      log(`FAILED to write results to ${env.SMOKE_RESULTS_FILE}`);
    }
  }
  let recorded = false;
  if (env.SMOKE_NO_POST === "1") {
    recorded = true;
    log("SMOKE_NO_POST=1: measurements were not recorded");
  } else if (env.SMOKE_RECORD_TOKEN) {
    recorded = await postRecords(results, env.SMOKE_RECORD_TOKEN, fetchImpl).catch(
      () => false,
    );
    log(recorded ? "recorded to smoke_records" : "FAILED to record to smoke_records");
  } else {
    log("SMOKE_RECORD_TOKEN is not set: nothing was recorded");
  }
  const abnormal = results.filter((r) => !r.ok).length;
  return abnormal === 0 && recorded && resultsWritten ? 0 : 1;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  run()
    .then((code) => process.exit(code))
    .catch((error) => {
      console.error(`Failed to measure smoke targets: ${error.message}`);
      process.exit(1);
    });
}
