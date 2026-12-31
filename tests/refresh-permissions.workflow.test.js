const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const yaml = require("js-yaml");

const workflow = yaml.load(
  fs.readFileSync(
    path.join(__dirname, "..", ".github", "workflows", "refresh-permissions.yml"),
    "utf-8",
  ),
);

function stepIndex(steps, matches, what) {
  const index = steps.findIndex(matches);
  assert.notEqual(index, -1, `expected the refresh job to ${what}`);
  return index;
}

// Intent: meshery/schemas#1458 - a refresh dropped permission rows that merged
// code depended on and committed the result, which failed the default branch.
test("the refresh checks the refreshed permissions before it commits them", () => {
  const steps = workflow.jobs.refresh.steps;

  const generate = stepIndex(
    steps,
    (step) => /\bmake generate-permissions\b/.test(step.run ?? ""),
    "regenerate the permission constants",
  );
  const check = stepIndex(
    steps,
    (step) => /\bmake test-permissions-source\b/.test(step.run ?? ""),
    "run make test-permissions-source",
  );
  const commit = stepIndex(
    steps,
    (step) => (step.uses ?? "").startsWith("stefanzweifel/git-auto-commit-action@"),
    "commit with git-auto-commit-action",
  );

  assert.ok(generate < check, "the check must read the regenerated constants");
  assert.ok(check < commit, "the check must run before the commit");

  // A step that may fail without failing the job would let the commit run.
  assert.equal(steps[check]["continue-on-error"], undefined);
  assert.equal(steps[check].if, undefined);
  assert.equal(steps[commit].if, undefined);
});
