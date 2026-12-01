// The quick-lead A/B test: does a name + phone form beside the quiz bring in
// more total leads? MODE "running" splits visitors 50/50; "control" or "quick"
// ends the test and gives everyone that arm.
export const EXPERIMENT_ID = "quickLead";
export const VARIANTS = ["control", "quick"];
export const MODE = "running";
// Pages where the arms differ; a visit is exposed once it views one.
export const EXPOSURE_PATHS = ["/", "/start"];

export const isVariant = value => VARIANTS.includes(value);

// stored: the saved arm, if any; override: the ?nos_exp value; random: 0..1.
// `save` says whether the arm should be written back to storage.
export function resolveVariant({stored, override, random, mode = MODE}) {
  if (mode !== "running") return {variant: mode, save: false};
  if (isVariant(override)) return {variant: override, save: override !== stored};
  if (isVariant(stored)) return {variant: stored, save: false};
  return {variant: random < 0.5 ? "control" : "quick", save: true};
}
