// Reads the quick-lead test's per-arm counters (see lib/analytics/rollup.mjs).
const num = v => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const rate = (n, d) => (d ? n / d : null);

// Standard normal CDF (Abramowitz & Stegun 26.2.17, accurate to ~1e-7).
function normalCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly =
    t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const upper = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * poly;
  return z >= 0 ? 1 - upper : upper;
}

function arm(raw = {}) {
  const exposed = num(raw.exposed);
  const leads = num(raw.leads);
  return {
    exposed,
    leads,
    quizLeads: num(raw.quizLeads),
    quickLeads: num(raw.quickLeads),
    rate: rate(leads, exposed),
  };
}

// arms: {control: {exposed, leads, quizLeads, quickLeads}, quick: {...}}.
// lift is the relative change in leads per exposed visit, quick over control.
// p is one-sided (pooled two-proportion z-test): the chance of a gap this
// large in quick's favor if the button made no difference.
export function compareArms(arms = {}) {
  const control = arm(arms?.control);
  const quick = arm(arms?.quick);
  const exposed = control.exposed + quick.exposed;
  const result = {
    control,
    quick,
    exposed,
    quickShare: rate(quick.exposed, exposed),
    lift: null,
    p: null,
  };
  if (!control.exposed || !quick.exposed) return result;
  if (control.leads) result.lift = quick.rate / control.rate - 1;
  const pooled = (control.leads + quick.leads) / exposed;
  const se = Math.sqrt(pooled * (1 - pooled) * (1 / control.exposed + 1 / quick.exposed));
  if (se > 0) result.p = 1 - normalCdf((quick.rate - control.rate) / se);
  return result;
}
