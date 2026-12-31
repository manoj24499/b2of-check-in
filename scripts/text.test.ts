import assert from "node:assert/strict";
import test from "node:test";
import { csvCell, isValidMobile, maskMobile, mobileDigits, parseTable, splitMobile } from "../lib/text";

test("mobile numbers", () => {
  assert.equal(mobileDigits("+91 98765-43210"), "919876543210");
  assert.ok(!isValidMobile("123"));
  assert.equal(maskMobile("9876543210"), "•••• 3210");
});

test("country codes", () => {
  assert.deepEqual(splitMobile("9876543210", "91"), { countryCode: "91", number: "9876543210" });
  assert.deepEqual(splitMobile("09876543210", "91"), { countryCode: "91", number: "9876543210" });
  assert.deepEqual(splitMobile("919876543210", "91"), { countryCode: "91", number: "9876543210" });
  assert.deepEqual(splitMobile("15126571371", "91"), { countryCode: "1", number: "5126571371" });
});

test("lists and CSV", () => {
  assert.deepEqual(parseTable('a,"b, c",d\r\n\r\n"e ""f""",g,h\n'), [["a", "b, c", "d"], ['e "f"', "g", "h"]]);
  assert.deepEqual(parseTable("a\tb\tc"), [["a", "b", "c"]]);
  assert.equal(csvCell("=1+1"), `"'=1+1"`);
});
