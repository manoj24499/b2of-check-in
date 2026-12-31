// Pure text helpers (no database access).

/** Digits only, so "+91 98765-43210" and "919876543210" are stored the same way. */
export function mobileDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function isValidMobile(digits: string): boolean {
  return digits.length >= 8 && digits.length <= 15;
}

/** Splits saved digits for the SMS provider: anything over ten digits starts with its country code. */
export function splitMobile(digits: string, defaultCountry: string): { countryCode: string; number: string } {
  const plain = digits.replace(/^0+/, "");
  if (plain.length <= 10) return { countryCode: defaultCountry, number: plain };
  return { countryCode: plain.slice(0, -10), number: plain.slice(-10) };
}

/** The form a number is saved in: numbers of the default country are kept without its code, as staff type them. */
export function storedMobile(digits: string, defaultCountry: string): string {
  const { countryCode, number } = splitMobile(digits, defaultCountry);
  return countryCode === defaultCountry ? number : countryCode + number;
}

export function cleanName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").slice(0, 100);
}

/** "•••• 3210" — enough for a parent to recognise their number without showing it on the venue tablet. */
export function maskMobile(digits: string): string {
  return `•••• ${digits.slice(-4)}`;
}

/** Splits CSV (or tab separated, as pasted from a spreadsheet) text into rows of trimmed cells. */
export function parseTable(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const delimiter = text.split("\n", 1)[0].includes("\t") ? "\t" : ",";
  const endRow = () => {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
    row = [];
    cell = "";
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (c === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (c === "\n") endRow();
    else cell += c;
  }
  endRow();
  return rows;
}

/** One CSV cell. A leading quote stops spreadsheets running text such as "=…" as a formula. */
export function csvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
