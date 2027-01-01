const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const https = require("node:https");
const { Readable } = require("node:stream");

const {
  extractGoogleSheetId,
  extractGoogleSheetGid,
  buildGoogleSheetsCsvUrl,
  loadCSV,
} = require("../build/lib/csv");

const PUBLISHED_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQwzrUSKfuSRcpkp7sJTw1cSB63s4HCjYLJeGPWECsvqn222hjaaONQlN4X8auKvlaB0es3BqV5rQyz/pub?gid=829069645&single=true&output=csv";

test("extractGoogleSheetId reads the ID from an edit URL", () => {
  assert.equal(
    extractGoogleSheetId("https://docs.google.com/spreadsheets/d/1AbCdEf_123-x/edit"),
    "1AbCdEf_123-x",
  );
});

test("extractGoogleSheetId does not take the 'e' of a published link as the sheet ID", () => {
  assert.equal(extractGoogleSheetId(PUBLISHED_URL), null);
});

test("loadCSV downloads a published Sheets URL unchanged and returns its CSV", async (t) => {
  const csv = "name,role\nAda,admin\n";
  const get = t.mock.method(https, "get", (url, options, callback) => {
    const response = Readable.from([Buffer.from(csv)]);
    response.statusCode = 200;
    callback(response);
    return new EventEmitter();
  });

  assert.equal(await loadCSV(PUBLISHED_URL), csv);
  assert.equal(get.mock.callCount(), 1);
  assert.equal(get.mock.calls[0].arguments[0], PUBLISHED_URL);
});

test("extractGoogleSheetGid reads gid from the query string", () => {
  assert.equal(
    extractGoogleSheetGid("https://docs.google.com/spreadsheets/d/abc/edit?gid=42"),
    "42",
  );
  assert.equal(extractGoogleSheetGid(PUBLISHED_URL), "829069645");
});

test("extractGoogleSheetGid reads gid from the URL fragment", () => {
  assert.equal(
    extractGoogleSheetGid("https://docs.google.com/spreadsheets/d/abc/edit#gid=829069645"),
    "829069645",
  );
});

test("an edit URL with #gid= exports the selected tab", () => {
  const url = "https://docs.google.com/spreadsheets/d/abc/edit#gid=7";
  assert.equal(
    buildGoogleSheetsCsvUrl(extractGoogleSheetId(url), extractGoogleSheetGid(url)),
    "https://docs.google.com/spreadsheets/d/abc/export?format=csv&gid=7",
  );
});

test("loadCSV rejects a --gid not selected by the published URL query", async (t) => {
  const get = t.mock.method(https, "get", () => {
    throw new Error("unexpected download");
  });
  const withoutTab = PUBLISHED_URL.replace("gid=829069645&", "");

  for (const url of [PUBLISHED_URL, withoutTab, `${withoutTab}#gid=123`]) {
    await assert.rejects(loadCSV(url, { gid: "123" }), /gid 123 does not match/);
  }
  assert.equal(get.mock.callCount(), 0);
});

test("loadCSV downloads a published URL when --gid matches its tab", async (t) => {
  const csv = "name,role\nAda,admin\n";
  const get = t.mock.method(https, "get", (url, options, callback) => {
    const response = Readable.from([Buffer.from(csv)]);
    response.statusCode = 200;
    callback(response);
    return new EventEmitter();
  });

  assert.equal(await loadCSV(PUBLISHED_URL, { gid: "829069645" }), csv);
  assert.equal(get.mock.calls[0].arguments[0], PUBLISHED_URL);
});
