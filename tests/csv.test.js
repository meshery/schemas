const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const http = require("node:http");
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
const CSV = "name,role\nAda,admin\n";

function mockCsvDownload(t) {
  return t.mock.method(https, "get", (url, options, callback) => {
    const response = Readable.from([Buffer.from(CSV)]);
    response.statusCode = 200;
    callback(response);
    return new EventEmitter();
  });
}

test("extractGoogleSheetId reads the ID from an edit URL", () => {
  assert.equal(
    extractGoogleSheetId("https://docs.google.com/spreadsheets/d/1AbCdEf_123-x/edit"),
    "1AbCdEf_123-x",
  );
});

test("extractGoogleSheetId does not take the 'e' of a published link as the sheet ID", () => {
  assert.equal(extractGoogleSheetId(PUBLISHED_URL), null);
});

test("loadCSV downloads published and unrelated CSV URLs unchanged", async (t) => {
  const get = mockCsvDownload(t);
  const urls = [
    PUBLISHED_URL,
    "https://example.org/data.csv?from=https://docs.google.com/spreadsheets/d/abc/edit",
  ];
  for (const url of urls) {
    assert.equal(await loadCSV(url), CSV);
  }
  assert.deepEqual(
    get.mock.calls.map((call) => call.arguments[0]),
    urls,
  );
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
  const unexpectedDownload = () => {
    throw new Error("unexpected download");
  };
  const httpsGet = t.mock.method(https, "get", unexpectedDownload);
  const httpGet = t.mock.method(http, "get", unexpectedDownload);
  const withoutTab = PUBLISHED_URL.replace("gid=829069645&", "");

  for (const url of [
    PUBLISHED_URL,
    withoutTab,
    `${withoutTab}#gid=123`,
    "https://docs.google.com:443/spreadsheets/d/e/abc/pub?gid=7&output=csv",
    "http://DOCS.GOOGLE.COM:80/spreadsheets/d/e/abc/pub?gid=0&output=csv",
  ]) {
    await assert.rejects(
      loadCSV(url, { gid: "123" }),
      /gid 123 does not match.*Publish to web.*select the individual tab.*choose CSV.*publish it.*pass the resulting URL/,
    );
  }
  assert.equal(httpsGet.mock.callCount(), 0);
  assert.equal(httpGet.mock.callCount(), 0);
});

test("loadCSV rejects unsupported Sheets links before downloading", async (t) => {
  const get = t.mock.method(https, "get", () => {
    throw new Error("unexpected download");
  });
  for (const url of [
    "https://docs.google.com/spreadsheets/u/0/d/abc/edit#gid=7",
    "https://docs.google.com/spreadsheets/d/e/abc/pubhtml?output=csv",
    "https://docs.google.com/spreadsheets/d/e/abc/pub?output=html",
  ]) {
    await assert.rejects(loadCSV(url), /Invalid Google Sheets URL/);
    await assert.rejects(
      loadCSV(url, { gid: "7" }),
      /Invalid Google Sheets URL/,
    );
  }
  assert.equal(get.mock.callCount(), 0);
});

test("loadCSV downloads a published URL when --gid matches its tab", async (t) => {
  const get = mockCsvDownload(t);
  const zero =
    "https://DOCS.GOOGLE.COM:443/spreadsheets/d/e/abc/pub?gid=0&output=csv";

  assert.equal(await loadCSV(PUBLISHED_URL, { gid: "829069645" }), CSV);
  assert.equal(await loadCSV(zero, { gid: "0" }), CSV);
  assert.equal(get.mock.calls[0].arguments[0], PUBLISHED_URL);
  assert.equal(get.mock.calls[1].arguments[0], zero);
});

test("loadCSV exports an edit link with a port and fragment as CSV", async (t) => {
  const get = mockCsvDownload(t);
  const url = "https://docs.google.com:443/spreadsheets/d/abc/edit#gid=7";
  assert.equal(await loadCSV(url), CSV);
  assert.equal(
    get.mock.calls[0].arguments[0],
    "https://docs.google.com/spreadsheets/d/abc/export?format=csv&gid=7",
  );
});
