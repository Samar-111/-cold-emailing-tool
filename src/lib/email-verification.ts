import dns from "node:dns/promises";

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "tempmail.com",
  "10minutemail.com",
  "yopmail.com",
  "trashmail.com",
  "sharklasers.com",
  "throwawaymail.com",
]);

export interface EmailCheckReport {
  email: string;
  syntaxValid: boolean;
  domain: string | null;
  disposable: boolean;
  mxValid: boolean;
  mxRecords: string[];
  dnsChecked: boolean;
  note: string;
}

export async function verifyEmailTechnicalChecks(email: string): Promise<EmailCheckReport> {
  const clean = email.trim().toLowerCase();
  const syntaxValid = EMAIL_REGEX.test(clean);
  if (!syntaxValid) {
    return {
      email: clean,
      syntaxValid: false,
      domain: null,
      disposable: false,
      mxValid: false,
      mxRecords: [],
      dnsChecked: false,
      note: "Invalid email syntax.",
    };
  }

  const domain = clean.split("@")[1];
  const disposable = DISPOSABLE_DOMAINS.has(domain);

  let mxRecords: string[] = [];
  let mxValid = false;
  let dnsChecked = false;

  try {
    const records = await dns.resolveMx(domain);
    dnsChecked = true;
    mxRecords = records
      .sort((a, b) => a.priority - b.priority)
      .map((r) => `${r.exchange} (pri ${r.priority})`);
    mxValid = records.length > 0;
  } catch {
    dnsChecked = false;
    mxValid = false;
  }

  const note = disposable
    ? "Disposable domain detected. Do not use for professional outreach."
    : mxValid
    ? "Syntax valid and domain MX records resolved. Note: genuine mailbox verification requires SMTP/commercial infrastructure and is not guaranteed by MX checks alone."
    : dnsChecked
    ? "Domain resolved, but no MX records found."
    : "Syntax valid; DNS MX lookup unavailable or timed out in current network environment.";

  return {
    email: clean,
    syntaxValid,
    domain,
    disposable,
    mxValid,
    mxRecords: mxRecords.slice(0, 5),
    dnsChecked,
    note,
  };
}
