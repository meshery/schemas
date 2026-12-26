const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const config = require("../build/lib/config");
const paths = require("../build/lib/paths");
const {
  MANIFEST_FILENAME,
  dependencyTableLines,
  findGlueExecutable,
  generatedFileDigests,
  generatedHeader,
  getPilotPackages,
  glueBuildArgs,
  listFiles,
  lockedVersions,
  missingDependencyLines,
  parseHostTriple,
  parseToolchainChannel,
  rawMixedErrorResponses,
  specDigest,
} = require("../build/generate-rust");

const crateRoot = paths.fromRoot(config.paths.rustDir);
const readRoot = (...segments) => fs.readFileSync(paths.fromRoot(...segments), "utf-8");

test("parseToolchainChannel accepts only an exact x.y.z release", () => {
  assert.equal(parseToolchainChannel('[toolchain]\nchannel = "1.99.1"\n'), "1.99.1");
  assert.throws(() => parseToolchainChannel('[toolchain]\nchannel = "stable"\n'), /exact release/);
  assert.throws(() => parseToolchainChannel('[toolchain]\nchannel = "1.99"\n'), /exact release/);
  assert.throws(() => parseToolchainChannel("[toolchain]\n"), /no \[toolchain\] channel/);
});

// Intent: the Rust pilot still generates once the key operations declare
// Cloud's MeshKit JSON 401 beside its plain-text 400, 404 and 500.
test("rawMixedErrorResponses leaves progenitor one error type per operation", () => {
  const bundled = JSON.parse(readRoot(config.getBundledOutputPath(getPilotPackages()[0])));
  const getKeyById = (spec) => spec.paths["/api/auth/keys/{keyId}"].get.responses;
  const mediaTypes = (responses) =>
    Object.fromEntries(Object.entries(responses).map(([status, r]) => [status, Object.keys(r.content || {})]));

  assert.deepEqual(mediaTypes(getKeyById(rawMixedErrorResponses(bundled))), {
    200: ["application/json"],
    400: ["text/plain"],
    401: ["text/plain"],
    404: ["text/plain"],
    500: ["text/plain"],
  });
  assert.deepEqual(getKeyById(bundled)[401].content["application/json"].schema.required, ["error"]);

  const onlyJson = { paths: { "/x": { get: { responses: { 401: { content: { "application/json": {} } } } } } } };
  assert.deepEqual(rawMixedErrorResponses(onlyJson), onlyJson);
});

test("findGlueExecutable reads the binary path from cargo JSON artifacts", () => {
  const artifact = (name, kind, executable) =>
    JSON.stringify({ reason: "compiler-artifact", target: { name, kind }, executable });
  const stdout = [
    artifact("meshery-schemas-rust-gen", ["lib"], null),
    "this line is not JSON and is skipped",
    artifact("meshery-schemas-rust-gen", ["bin"], "/repo/build/rust-gen/target/x86_64-unknown-linux-gnu/debug/meshery-schemas-rust-gen"),
  ].join("\n");

  // A CARGO_BUILD_TARGET layout reports the triple-prefixed path, which a
  // hardcoded target/debug assumption would miss.
  assert.equal(
    findGlueExecutable(stdout),
    "/repo/build/rust-gen/target/x86_64-unknown-linux-gnu/debug/meshery-schemas-rust-gen",
  );
  assert.equal(findGlueExecutable(""), null);
  assert.equal(findGlueExecutable(artifact("other-crate", ["bin"], "/x/other-crate")), null);
  assert.equal(findGlueExecutable(artifact("meshery-schemas-rust-gen", ["bin"], null)), null);
});

test("parseHostTriple reads the host line from rustc -vV output", () => {
  const verbose = [
    "rustc 1.99.1 (58cf8f9c3 2026-10-13)",
    "binary: rustc",
    "commit-hash: 58cf8f9c35b355199727627d07ae34a4e2846d67",
    "commit-date: 2026-10-13",
    "host: x86_64-unknown-linux-gnu",
    "release: 1.99.1",
    "LLVM version: 23.1.1",
    "",
  ].join("\n");
  assert.equal(parseHostTriple(verbose), "x86_64-unknown-linux-gnu");
  assert.throws(() => parseHostTriple("rustc 1.99.1\nrelease: 1.99.1\n"), /no host triple/);
});

test("glueBuildArgs pins the host target whatever CARGO_BUILD_TARGET names", () => {
  const host = "x86_64-unknown-linux-gnu";
  const manifest = "/repo/build/rust-gen/Cargo.toml";
  const expected = [
    "build",
    "--locked",
    "--target",
    host,
    "--message-format=json",
    "--manifest-path",
    manifest,
  ];
  const previous = process.env.CARGO_BUILD_TARGET;
  try {
    // A non-host target setting must not move the glue build off the host:
    // --target on the command line wins over the environment variable.
    process.env.CARGO_BUILD_TARGET = "aarch64-unknown-linux-gnu";
    assert.deepEqual(glueBuildArgs(host, manifest), expected);
    // And with the setting unset, the same host target is selected.
    delete process.env.CARGO_BUILD_TARGET;
    assert.deepEqual(glueBuildArgs(host, manifest), expected);
  } finally {
    if (previous === undefined) {
      delete process.env.CARGO_BUILD_TARGET;
    } else {
      process.env.CARGO_BUILD_TARGET = previous;
    }
  }
});

test("lockedVersions reads one package's versions from a Cargo.lock", () => {
  const lock = [
    "version = 4",
    "",
    "[[package]]",
    'name = "progenitor"',
    'version = "0.17.0"',
    "",
    "[[package]]",
    'name = "progenitor-impl"',
    'version = "0.17.0"',
    "",
  ].join("\n");

  assert.deepEqual(lockedVersions(lock, "progenitor"), ["0.17.0"]);
  assert.deepEqual(lockedVersions(lock, "missing"), []);
});

test("missingDependencyLines compares [dependencies] lines verbatim", () => {
  const cargoToml = [
    "[package]",
    'name = "x"',
    "",
    "[dependencies]",
    "# a comment",
    'serde = { version = "1.0", features = ["derive"] }',
    "",
    "[dev-dependencies]",
    'uuid = { version = "1.0", features = ["serde"] }',
  ].join("\n");

  assert.deepEqual(dependencyTableLines(cargoToml), ['serde = { version = "1.0", features = ["derive"] }']);
  assert.deepEqual(missingDependencyLines(['serde = { version = "1.0", features = ["derive"] }'], cargoToml), []);
  // A dev-dependency does not satisfy a dependency, and a changed requirement is a miss.
  assert.deepEqual(missingDependencyLines(['uuid = { version = "1.0", features = ["serde"] }'], cargoToml), [
    'uuid = { version = "1.0", features = ["serde"] }',
  ]);
  assert.deepEqual(missingDependencyLines(['serde = "1.0"'], cargoToml), ['serde = "1.0"']);
});

test("generatedHeader marks the file generated without rustfmt's @generated skip marker", () => {
  const header = generatedHeader("_openapi_build/constructs/v1beta2/key/merged-openapi.json");

  assert.match(header, /DO NOT EDIT\./);
  assert.match(header, /make generate-rust/);
  assert.doesNotMatch(header, /@generated/);
});

test("rust generator and toolchain pins are exact and agree with each other", () => {
  assert.equal(config.rust.generatorCrate, "progenitor");
  assert.match(config.rust.generatorVersion, /^\d+\.\d+\.\d+$/);

  const glueDeps = dependencyTableLines(readRoot(config.paths.rustGenDir, "Cargo.toml"));
  const pin = glueDeps.find((line) => line.startsWith("progenitor ="));
  assert.ok(pin && pin.includes(`"=${config.rust.generatorVersion}"`), `glue must pin progenitor =${config.rust.generatorVersion}`);

  // Every glue dependency is exact-pinned, so a `cargo update` cannot move
  // one without this test noticing.
  for (const line of glueDeps) {
    assert.match(line, /"=/, `glue dependency must be exact-pinned: ${line}`);
  }

  // The crate's rust-version floor is the pinned toolchain: CI builds
  // against exactly that release and there is no separate MSRV job.
  const toolchainChannel = parseToolchainChannel(readRoot(config.paths.rustToolchainFile));
  const rustVersion = readRoot(config.paths.rustDir, "Cargo.toml").match(/^rust-version = "([^"]+)"$/m)?.[1];
  assert.equal(rustVersion, toolchainChannel, "rust/Cargo.toml rust-version must match the pinned toolchain");

  const lock = readRoot(config.paths.rustGenDir, "Cargo.lock");
  assert.deepEqual(lockedVersions(lock, "progenitor"), [config.rust.generatorVersion]);
  assert.deepEqual(lockedVersions(lock, "progenitor-impl"), [config.rust.generatorVersion]);

  parseToolchainChannel(readRoot(config.paths.rustToolchainFile));
});

test("rust pilot constructs resolve through shared discovery and match the python pilot", () => {
  const pilot = getPilotPackages();

  assert.ok(pilot.length > 0);
  for (const pkg of pilot) {
    assert.ok(config.rust.pilotPackages.includes(`${pkg.version}/${pkg.dirName}`));
  }
  assert.deepEqual([...config.rust.pilotPackages].sort(), [...config.python.pilotPackages].sort());
});

test("committed rust output matches its manifest spec and generated-file digests", () => {
  const manifestPath = path.join(crateRoot, MANIFEST_FILENAME);
  assert.ok(
    paths.fileExists(manifestPath),
    `missing ${config.paths.rustDir}/${MANIFEST_FILENAME}; run 'make generate-rust' first`,
  );
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));

  const pinHint = "committed rust manifest pins differ from build/lib/config.js or rust-toolchain.toml; run 'make generate-rust'";
  assert.equal(manifest.generator, config.rust.generatorCrate, pinHint);
  assert.equal(manifest.generatorVersion, config.rust.generatorVersion, pinHint);
  assert.equal(manifest.interface, config.rust.interface, pinHint);
  assert.equal(manifest.tags, config.rust.tags, pinHint);
  assert.equal(manifest.toolchain, parseToolchainChannel(readRoot(config.paths.rustToolchainFile)), pinHint);

  assert.deepEqual(Object.keys(manifest.specs).sort(), [...config.rust.pilotPackages].sort());
  for (const [key, entry] of Object.entries(manifest.specs)) {
    const specPath = paths.fromRoot(entry.spec);
    assert.ok(
      paths.fileExists(specPath),
      `bundled spec for ${key} not found at ${entry.spec}; run 'node build/bundle-openapi.js' first`,
    );
    assert.equal(
      specDigest(specPath),
      entry.sha256,
      `committed rust client for ${key} is stale (spec digest mismatch); run 'make generate-rust'`,
    );
  }

  const moduleDirs = getPilotPackages().map((pkg) => path.join(crateRoot, "src", pkg.name));
  assert.deepEqual(
    generatedFileDigests(crateRoot, moduleDirs),
    manifest.files,
    "committed generated rust files differ from the manifest digests (hand-edited or stale); run 'make generate-rust'",
  );
});

test("scaffold Cargo.toml declares every dependency the generated code needs", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(crateRoot, MANIFEST_FILENAME), "utf-8"));
  const cargoToml = fs.readFileSync(path.join(crateRoot, "Cargo.toml"), "utf-8");

  assert.match(cargoToml, new RegExp(`^name = "${config.rust.crateName}"$`, "m"));
  assert.match(cargoToml, new RegExp(`^name = "${config.rust.libName}"$`, "m"));
  for (const [key, lines] of Object.entries(manifest.dependencies)) {
    assert.deepEqual(
      missingDependencyLines(lines, cargoToml),
      [],
      `${config.paths.rustDir}/Cargo.toml is missing dependency lines the ${key} module needs`,
    );
  }
});

test("committed rust tree keeps scaffold/generated separation and no build output", () => {
  for (const pkg of getPilotPackages()) {
    const moduleDir = path.join(crateRoot, "src", pkg.name);
    assert.ok(
      paths.fileExists(path.join(moduleDir, "mod.rs")),
      `generated ${pkg.name} client is missing; run 'make generate-rust'`,
    );
    assert.ok(
      paths.fileExists(path.join(moduleDir, "types", "mod.rs")),
      `generated ${pkg.name} models are missing; run 'make generate-rust'`,
    );
    assert.match(
      fs.readFileSync(paths.fromRoot(config.paths.rustDir, "src", "lib.rs"), "utf-8"),
      new RegExp(`^pub mod ${pkg.name};$`, "m"),
      `src/lib.rs must declare the generated ${pkg.name} module`,
    );

    const header = generatedHeader(config.getBundledOutputPath(pkg));
    for (const relative of listFiles(crateRoot, [moduleDir])) {
      assert.match(relative, /\.rs$/, `only Rust sources belong in a generated module: ${relative}`);
      assert.ok(
        fs.readFileSync(path.join(crateRoot, relative), "utf-8").startsWith(header),
        `${relative} lacks the generated-file header; run 'make generate-rust'`,
      );
    }
  }

  // Hand-maintained scaffold files say so and never carry the generated header.
  for (const scaffold of ["Cargo.toml", path.join("src", "lib.rs")]) {
    const text = fs.readFileSync(path.join(crateRoot, scaffold), "utf-8");
    assert.match(text, /HAND-MAINTAINED SCAFFOLD/, `${scaffold} must be marked as hand-maintained`);
    assert.doesNotMatch(text, /DO NOT EDIT/, `${scaffold} must not carry the generated header`);
  }

  // Build output stays out of git; both lockfiles stay in.
  for (const target of [`${config.paths.rustDir}/target/`, `${config.paths.rustGenDir}/target/`]) {
    const ignored = spawnSync("git", ["check-ignore", "-q", target], { cwd: paths.getProjectRoot() });
    assert.equal(ignored.status, 0, `${target} must be git-ignored`);
  }
  for (const lock of [`${config.paths.rustDir}/Cargo.lock`, `${config.paths.rustGenDir}/Cargo.lock`]) {
    const ignored = spawnSync("git", ["check-ignore", "-q", lock], { cwd: paths.getProjectRoot() });
    assert.equal(ignored.status, 1, `${lock} must not be git-ignored`);
  }
});
