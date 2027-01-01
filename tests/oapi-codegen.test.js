// Go generation must run only the pinned oapi-codegen: a newer copy (v2.9.0)
// in ~/go/bin regenerated every model into code that did not compile, because
// the generator put GOPATH/bin ahead of PATH and never checked the version.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const config = require("../build/lib/config");
const { resolvePinnedOapiCodegen } = require("../build/lib/oapi-codegen");

const skip = process.platform === "win32" ? "stand-in binaries are shell scripts" : false;
const PINNED = config.oapiCodegen.version;
const INSTALL = `go install github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@${PINNED}`;

// What `oapi-codegen --version` prints for a `go install`ed binary: the module
// path, then its version ("(devel)" when built from a source checkout).
function versionOutput(version) {
  return `github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen\n${version}\n`;
}

function withDirs(fn) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "schemas-oapi-codegen-"));
  const dir = (name) => {
    const full = path.join(root, name);
    fs.mkdirSync(full, { recursive: true });
    return full;
  };
  const cleanup = () => fs.rmSync(root, { recursive: true, force: true });
  let result;
  try {
    result = fn(dir);
  } catch (err) {
    cleanup();
    throw err;
  }
  if (result && typeof result.then === "function") {
    return result.finally(cleanup);
  }
  cleanup();
  return result;
}

function installStandIn(dir, version) {
  const binary = path.join(dir, "oapi-codegen");
  fs.writeFileSync(binary, `#!/bin/sh\nprintf '%s' '${versionOutput(version)}'\n`, { mode: 0o755 });
  return binary;
}

test("a newer oapi-codegen is refused with its path, the pin and the pinned install command", { skip }, () => {
  withDirs((dir) => {
    const gobin = dir("gobin");
    const newer = installStandIn(gobin, "v2.9.0");

    assert.throws(
      () => resolvePinnedOapiCodegen({ PATH: dir("empty"), GOBIN: gobin }),
      (err) => {
        assert.ok(err.message.includes(`${newer} is v2.9.0`), err.message);
        assert.ok(err.message.includes(`requires ${PINNED}`), err.message);
        assert.ok(err.message.includes(INSTALL), err.message);
        return true;
      },
    );
  });
});

test("a refused copy outside the go install directory says that directory must come first on PATH", { skip }, () => {
  withDirs((dir) => {
    const elsewhere = dir("usr-local-bin");
    installStandIn(elsewhere, "v2.9.0");
    const gobin = dir("gobin");

    assert.throws(
      () => resolvePinnedOapiCodegen({ PATH: elsewhere, GOBIN: gobin }),
      (err) => {
        assert.ok(err.message.includes(`installs into ${gobin}, which must then come before ${elsewhere} on PATH`), err.message);
        assert.ok(!err.message.includes("replaces the copy"), err.message);
        return true;
      },
    );
  });
});

test("a source-built oapi-codegen reporting (devel) is refused", { skip }, () => {
  withDirs((dir) => {
    const bin = dir("bin");
    installStandIn(bin, "(devel)");

    assert.throws(() => resolvePinnedOapiCodegen({ PATH: bin, GOBIN: dir("gobin") }), /is \(devel\)/);
  });
});

test("a pinned copy on PATH is used ahead of another version in the go install directory", { skip }, () => {
  withDirs((dir) => {
    const onPath = installStandIn(dir("pinned"), PINNED);
    const gobin = dir("gobin");
    installStandIn(gobin, "v2.9.0");

    assert.deepEqual(resolvePinnedOapiCodegen({ PATH: path.dirname(onPath), GOBIN: gobin }), {
      path: onPath,
      version: PINNED,
    });
  });
});

test("the go install directory is searched when PATH has no oapi-codegen", { skip }, () => {
  withDirs((dir) => {
    const goPath = dir("gopath");
    const installed = installStandIn(dir("gopath/bin"), PINNED);

    assert.equal(resolvePinnedOapiCodegen({ PATH: dir("empty"), GOPATH: goPath }).path, installed);
  });
});

test("a missing oapi-codegen names the pinned install command, never @latest", { skip }, () => {
  withDirs((dir) => {
    assert.throws(
      () => resolvePinnedOapiCodegen({ PATH: dir("empty"), GOBIN: dir("gobin") }),
      (err) => {
        assert.ok(err.message.includes(INSTALL), err.message);
        assert.ok(!err.message.includes("@latest"), err.message);
        return true;
      },
    );
  });
});

test("generation runs the checked binary itself, even when its path holds a shell expansion", { skip }, async () => {
  const { generateGoModels } = require("../build/generate-golang");
  const keyPackage = config
    .getSchemaPackages()
    .find((pkg) => pkg.version === "v1beta1" && pkg.dirName === "key");

  await withDirs(async (dir) => {
    // A shell would expand "$OAPI_CODEGEN_PROBE" and run a binary from another
    // directory than the one whose version was checked.
    const checkedDir = dir("$OAPI_CODEGEN_PROBE");
    const marker = path.join(checkedDir, "ran");
    const binary = path.join(checkedDir, "oapi-codegen");
    fs.writeFileSync(binary, `#!/bin/sh\ntouch '${marker}'\nexit 1\n`, { mode: 0o755 });

    const probe = process.env.OAPI_CODEGEN_PROBE;
    process.env.OAPI_CODEGEN_PROBE = dir("elsewhere");
    try {
      await assert.rejects(generateGoModels(keyPackage, binary), /Go model generation failed for key/);
    } finally {
      if (probe === undefined) delete process.env.OAPI_CODEGEN_PROBE;
      else process.env.OAPI_CODEGEN_PROBE = probe;
    }
    assert.ok(fs.existsSync(marker), "the checked binary did not run");
  });
});
