const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const script = path.join(__dirname, "../build/apply-permissions-updates.js");

function run(source, updated, ...flags) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "apply-permissions-"));
  const src = path.join(dir, "src");
  fs.mkdirSync(src);
  fs.writeFileSync(path.join(src, "a.ts"), source);
  fs.writeFileSync(path.join(dir, "diff.json"), JSON.stringify({ updated }));
  const result = spawnSync(
    process.execPath,
    [script, path.join(dir, "diff.json"), "--path", src, ...flags],
    { encoding: "utf-8" },
  );
  const output = fs.readFileSync(path.join(src, "a.ts"), "utf-8");
  fs.rmSync(dir, { recursive: true, force: true });
  return { status: result.status, output };
}

const rename = (old_name, new_name) => ({ id: old_name, old_name, new_name });

test("renames whole identifiers only", () => {
  const { status, output } = run(
    "Keys.ViewDesign; Keys.ViewDesignPattern; Keys.CanViewDesign; 'ViewDesign'\n",
    [rename("ViewDesign", "ReadDesign")],
  );
  assert.equal(status, 0);
  assert.equal(
    output,
    "Keys.ReadDesign; Keys.ViewDesignPattern; Keys.CanViewDesign; 'ReadDesign'\n",
  );
});

test("preserves identifiers containing Unicode characters", () => {
  const { status, output } = run(
    "préViewDesign ViewDesign名 a\u0301ViewDesign ViewDesign\u200C ViewDesign\n",
    [rename("ViewDesign", "ReadDesign")],
  );
  assert.equal(status, 0);
  assert.equal(output, "préViewDesign ViewDesign名 a\u0301ViewDesign ViewDesign\u200C ReadDesign\n");
});

test("does not rename a name twice when renames chain", () => {
  const { output } = run("First Second\n", [
    rename("First", "Second"),
    rename("Second", "Third"),
  ]);
  assert.equal(output, "Second Third\n");
});

test("--dry leaves files alone", () => {
  const { status, output } = run("ViewDesign\n", [rename("ViewDesign", "ReadDesign")], "--dry");
  assert.equal(status, 0);
  assert.equal(output, "ViewDesign\n");
});

for (const flags of [["--dry-run"], ["--ext", "ts"], ["extra.json"], ["--path"], ["--path", "--dry"]]) {
  test(`rejects ${flags.join(" ")} without changing files`, () => {
    const { status, output } = run("ViewDesign\n", [rename("ViewDesign", "ReadDesign")], ...flags);
    assert.equal(status, 1);
    assert.equal(output, "ViewDesign\n");
  });
}

// Runs the script over a tree prepared by `setup`, then lets `check` inspect it.
function runTree(setup, updated, check) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "apply-permissions-"));
  const src = path.join(dir, "src");
  fs.mkdirSync(src);
  const write = (name, content) => {
    const file = path.join(src, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    return file;
  };
  try {
    setup({ dir, src, write });
    fs.writeFileSync(path.join(dir, "diff.json"), JSON.stringify({ updated }));
    const result = spawnSync(
      process.execPath,
      [script, path.join(dir, "diff.json"), "--path", src],
      { encoding: "utf-8" },
    );
    check({
      status: result.status,
      log: result.stdout + result.stderr,
      dir,
      src,
      read: (name) => fs.readFileSync(path.join(src, name), "utf-8"),
    });
  } finally {
    for (const name of fs.readdirSync(src)) {
      const entry = path.join(src, name);
      if (fs.lstatSync(entry).isDirectory()) fs.chmodSync(entry, 0o755);
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const viewToRead = [rename("ViewDesign", "ReadDesign")];
const isRoot = process.getuid?.() === 0;

test("searches hidden files but not .git or node_modules", () => {
  runTree(
    ({ write }) => {
      write(".env.example", "ViewDesign\n");
      write(".git/config", "ViewDesign\n");
      write("node_modules/pkg/index.js", "ViewDesign\n");
    },
    viewToRead,
    ({ status, read }) => {
      assert.equal(status, 0);
      assert.equal(read(".env.example"), "ReadDesign\n");
      assert.equal(read(".git/config"), "ViewDesign\n");
      assert.equal(read("node_modules/pkg/index.js"), "ViewDesign\n");
    },
  );
});

test("does not write through a symlink that leaves the folder", () => {
  runTree(
    ({ dir, src }) => {
      fs.writeFileSync(path.join(dir, "outside.ts"), "ViewDesign\n");
      fs.symlinkSync(path.join(dir, "outside.ts"), path.join(src, "link.ts"));
    },
    viewToRead,
    ({ status, dir }) => {
      assert.equal(status, 0);
      assert.equal(fs.readFileSync(path.join(dir, "outside.ts"), "utf-8"), "ViewDesign\n");
    },
  );
});

test("updates the target of an explicitly named file symlink", () => {
  runTree(
    ({ dir, src }) => {
      fs.writeFileSync(path.join(dir, "target.ts"), "ViewDesign\n");
      fs.symlinkSync(path.join(dir, "target.ts"), path.join(src, "link.ts"));
    },
    viewToRead,
    ({ dir, src }) => {
      const link = path.join(src, "link.ts");
      const result = spawnSync(
        process.execPath,
        [script, path.join(dir, "diff.json"), "--path", link],
        { encoding: "utf-8" },
      );
      assert.equal(result.status, 0);
      assert.equal(fs.lstatSync(link).isSymbolicLink(), true);
      assert.equal(fs.readFileSync(path.join(dir, "target.ts"), "utf-8"), "ReadDesign\n");
    },
  );
});

test("refuses conflicting renames of one name before touching any file", () => {
  runTree(
    ({ write }) => write("a.ts", "ViewDesign\n"),
    [rename("ViewDesign", "ReadDesign"), rename("ViewDesign", "SeeDesign")],
    ({ status, log, read }) => {
      assert.notEqual(status, 0);
      assert.match(log, /Conflicting renames for ViewDesign/);
      assert.equal(read("a.ts"), "ViewDesign\n");
    },
  );
});

test("leaves a file that is not valid UTF-8 untouched and fails", () => {
  const bytes = Buffer.from([...Buffer.from("ViewDesign // "), 0xff, 0x0a]);
  runTree(
    ({ write }) => write("a.ts", bytes),
    viewToRead,
    ({ status, log, src }) => {
      assert.notEqual(status, 0);
      assert.doesNotMatch(log, /Updates applied/);
      assert.deepEqual(fs.readFileSync(path.join(src, "a.ts")), bytes);
    },
  );
});

test("keeps the file mode", () => {
  runTree(
    ({ write }) => fs.chmodSync(write("run.sh", "ViewDesign\n"), 0o755),
    viewToRead,
    ({ src, read }) => {
      assert.equal(read("run.sh"), "ReadDesign\n");
      assert.equal(fs.statSync(path.join(src, "run.sh")).mode & 0o777, 0o755);
    },
  );
});

test("preserves a pre-existing temporary file when an update fails", () => {
  runTree(
    ({ dir, write }) => {
      write("a.ts", "ViewDesign\n");
      fs.writeFileSync(path.join(dir, "preload.js"), `
        const fs = require("node:fs");
        const open = fs.openSync;
        fs.openSync = function (file, flags, ...args) {
          if (flags === "wx") fs.writeFileSync(file, "existing content");
          return open.call(this, file, flags, ...args);
        };
      `);
    },
    viewToRead,
    ({ dir, src, read }) => {
      fs.writeFileSync(path.join(src, "a.ts"), "ViewDesign\n");
      const result = spawnSync(
        process.execPath,
        ["--require", path.join(dir, "preload.js"), script, path.join(dir, "diff.json"), "--path", path.join(src, "a.ts")],
        { encoding: "utf-8" },
      );
      assert.notEqual(result.status, 0);
      assert.equal(read("a.ts"), "ViewDesign\n");
      const [temp] = fs.readdirSync(src).filter((name) => name.endsWith(".tmp"));
      assert.equal(read(temp), "existing content");
    },
  );
});

test("updates a file whose name is at the length limit", () => {
  const name = `${"a".repeat(252)}.ts`;
  runTree(
    ({ write }) => write(name, "ViewDesign\n"),
    viewToRead,
    ({ status, read }) => {
      assert.equal(status, 0);
      assert.equal(read(name), "ReadDesign\n");
    },
  );
});

test("never makes the temporary copy readable by others", () => {
  runTree(
    ({ dir, write }) => {
      fs.chmodSync(write("a.ts", ""), 0o600);
      fs.writeFileSync(path.join(dir, "preload.js"), `
        const fs = require("node:fs");
        const chmod = fs.chmodSync;
        fs.chmodSync = function (file, mode) {
          process.stdout.write("created:" + (fs.statSync(file).mode & 0o777).toString(8));
          return chmod.call(this, file, mode);
        };
      `);
    },
    viewToRead,
    ({ dir, src }) => {
      const file = path.join(src, "a.ts");
      fs.writeFileSync(file, "ViewDesign\n");
      const result = spawnSync(
        process.execPath,
        ["--require", path.join(dir, "preload.js"), script, path.join(dir, "diff.json"), "--path", file],
        { encoding: "utf-8" },
      );
      assert.equal(result.status, 0);
      assert.match(result.stdout, /created:600/);
    },
  );
});

test("fails on a named binary file that holds an old name", () => {
  runTree(
    ({ write }) => write("a.ts", "ViewDesign\0\n"),
    viewToRead,
    ({ dir, src, read }) => {
      // Found by walking the folder, it is skipped; named directly, it is an error.
      const file = path.join(src, "a.ts");
      const result = spawnSync(
        process.execPath,
        [script, path.join(dir, "diff.json"), "--path", file],
        { encoding: "utf-8" },
      );
      const log = result.stdout + result.stderr;
      assert.notEqual(result.status, 0);
      assert.match(log, /binary file/);
      assert.doesNotMatch(log, /Updates applied/);
      assert.equal(read("a.ts"), "ViewDesign\0\n");
    },
  );
});

for (const [label, content] of [
  ["a longer name in a binary file", Buffer.from("ViewDesignPattern\0\n")],
  ["the old name in UTF-16LE", Buffer.from("ViewDesign\n", "utf16le")],
]) {
  test(`fails on a named file holding ${label}`, () => {
    runTree(
      ({ write }) => write("a.ts", content),
      viewToRead,
      ({ dir, src }) => {
        const file = path.join(src, "a.ts");
        const result = spawnSync(
          process.execPath,
          [script, path.join(dir, "diff.json"), "--path", file],
          { encoding: "utf-8" },
        );
        const log = result.stdout + result.stderr;
        assert.notEqual(result.status, 0);
        assert.match(log, /binary file/);
        assert.doesNotMatch(log, /Updates applied/);
        assert.deepEqual(fs.readFileSync(file), content);
      },
    );
  });
}

test("a failed write keeps the original and is not reported as success", { skip: isRoot }, () => {
  runTree(
    ({ src, write }) => {
      write("locked/a.ts", "ViewDesign\n");
      fs.chmodSync(path.join(src, "locked"), 0o555);
    },
    viewToRead,
    ({ status, log, read }) => {
      assert.notEqual(status, 0);
      assert.doesNotMatch(log, /Updates applied/);
      assert.equal(read("locked/a.ts"), "ViewDesign\n");
    },
  );
});

test("reports an unreadable folder while updating the rest", { skip: isRoot }, () => {
  runTree(
    ({ src, write }) => {
      write("a.ts", "ViewDesign\n");
      write("closed/b.ts", "ViewDesign\n");
      fs.chmodSync(path.join(src, "closed"), 0o000);
    },
    viewToRead,
    ({ status, log, read }) => {
      assert.notEqual(status, 0);
      assert.doesNotMatch(log, /Updates applied/);
      assert.equal(read("a.ts"), "ReadDesign\n");
    },
  );
});
