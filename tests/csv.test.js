const test = require("node:test");
const assert = require("node:assert/strict");

const {
  extractGoogleSheetId,
  extractGoogleSheetGid,
  buildGoogleSheetsCsvUrl,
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
