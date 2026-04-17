// CyberShield AI — client-side phishing/threat analyzer
// Uses keyword + pattern scoring (TF-IDF-style weighting) and explanation engine.

export type Severity = "Safe" | "Low" | "Medium" | "High" | "Critical";
export type ThreatType = "Safe" | "Phishing" | "Malware" | "Social Engineering" | "Suspicious URL";

export interface AnalysisIndicator {
  label: string;
  detail: string;
  weight: number;
}

export interface AnalysisResult {
  id: string;
  input: string;
  truncatedInput: string;
  threatType: ThreatType;
  severity: Severity;
  score: number; // 0-100
  confidence: number; // 0-1
  indicators: AnalysisIndicator[];
  explanation: string;
  recommendation: string;
  timestamp: number;
}

// Weighted keyword bank
const SIGNALS: { pattern: RegExp; weight: number; label: string; detail: string }[] = [
  { pattern: /\b(urgent|immediately|asap|right away|act now)\b/i, weight: 14, label: "Artificial Urgency", detail: "Uses urgent language to pressure quick action and bypass rational checks." },
  { pattern: /\b(verify|confirm|validate)\b.{0,30}\b(account|identity|password)\b/i, weight: 18, label: "Credential Bait", detail: "Asks you to verify or confirm sensitive account credentials." },
  { pattern: /\b(suspended|locked|disabled|deactivated|expire[sd]?)\b/i, weight: 12, label: "Fear Tactic", detail: "Threatens account suspension or loss to provoke panic." },
  { pattern: /\bclick (here|below|this link)\b/i, weight: 10, label: "Suspicious Call-to-Action", detail: "Generic 'click here' link masking the true destination." },
  { pattern: /\b(login|sign[ -]?in)\b.{0,40}\b(now|immediately|here)\b/i, weight: 14, label: "Forced Login Prompt", detail: "Pushes you toward an immediate login form, likely fake." },
  { pattern: /\b(wire transfer|bank transfer|gift card|bitcoin|crypto|western union)\b/i, weight: 22, label: "Financial Fraud Vector", detail: "Requests money transfer through untraceable channels." },
  { pattern: /\b(ssn|social security|credit card|cvv|pin number|one[- ]time password|otp)\b/i, weight: 20, label: "PII Harvest", detail: "Solicits highly sensitive personal or financial information." },
  { pattern: /\b(dear (customer|user|sir|madam|valued))\b/i, weight: 8, label: "Generic Salutation", detail: "Uses impersonal greeting, lacks recipient-specific context." },
  { pattern: /https?:\/\/[^\s]*(bit\.ly|tinyurl|goo\.gl|t\.co|ow\.ly|is\.gd|buff\.ly)\S*/i, weight: 18, label: "URL Shortener", detail: "Hides the real destination behind a shortened link." },
  { pattern: /https?:\/\/(\d{1,3}\.){3}\d{1,3}/i, weight: 20, label: "Raw IP Address", detail: "Link points directly to a numeric IP rather than a known domain." },
  { pattern: /https?:\/\/[^\s]*(secure|account|verify|update|login|auth|billing)[-.][a-z0-9-]+\.[a-z]{2,}/i, weight: 16, label: "Lookalike Domain", detail: "Domain combines security keywords with unfamiliar host — common phishing pattern." },
  { pattern: /\b(winner|congratulations|you[' ]?ve won|claim your prize|lottery|inheritance)\b/i, weight: 16, label: "Lottery / Prize Scam", detail: "Promises an unexpected reward — classic advance-fee fraud." },
  { pattern: /\b(invoice|receipt|payment) (attached|enclosed)\b/i, weight: 12, label: "Attachment Bait", detail: "References attached document, common malware delivery vector." },
  { pattern: /\.(exe|scr|bat|vbs|js|jar|zip|rar)\b/i, weight: 18, label: "Executable Attachment", detail: "References an executable or archive file — high malware risk." },
  { pattern: /\b(ceo|cfo|director|manager).{0,40}(urgent|favor|task|confidential)/i, weight: 16, label: "Executive Impersonation", detail: "Mimics authority figure requesting confidential action — BEC pattern." },
  { pattern: /\bpassword\b.{0,30}\b(send|share|email|reply)/i, weight: 22, label: "Password Solicitation", detail: "Directly asks you to send your password — never legitimate." },
];

const SAFE_SIGNALS: RegExp[] = [
  /\b(meeting|schedule|agenda|project|deadline|standup|sprint)\b/i,
  /\b(thanks|regards|sincerely|cheers|best)\b/i,
  /\b(report|document|presentation|review)\b/i,
];

function classifyType(indicators: AnalysisIndicator[]): ThreatType {
  if (indicators.length === 0) return "Safe";
  const labels = indicators.map((i) => i.label).join(" ");
  if (/Executive|Salutation|Urgency|Fear/.test(labels) && /Credential|Login|PII|Password/.test(labels)) return "Social Engineering";
  if (/Executable|Attachment Bait/.test(labels)) return "Malware";
  if (/Lookalike|Shortener|IP Address/.test(labels)) return "Suspicious URL";
  return "Phishing";
}

function severityFromScore(score: number): Severity {
  if (score >= 75) return "Critical";
  if (score >= 50) return "High";
  if (score >= 30) return "Medium";
  if (score >= 15) return "Low";
  return "Safe";
}

function recommendationFor(severity: Severity, type: ThreatType): string {
  switch (severity) {
    case "Critical":
      return "Do NOT interact. Quarantine immediately, report to your security team, and delete. Never reply or click any links.";
    case "High":
      return `Treat as ${type.toLowerCase()}. Don't click links or download attachments. Verify the sender through a separate trusted channel before any action.`;
    case "Medium":
      return "Suspicious. Hover over links to inspect URLs, verify the sender's address character-by-character, and confirm out-of-band before responding.";
    case "Low":
      return "Mostly safe but proceed with normal caution. Double-check the sender if anything feels off.";
    default:
      return "No threats detected. Keep practicing good cyber hygiene.";
  }
}

export function analyze(input: string): AnalysisResult {
  const text = input.trim();
  const indicators: AnalysisIndicator[] = [];

  for (const sig of SIGNALS) {
    if (sig.pattern.test(text)) {
      indicators.push({ label: sig.label, detail: sig.detail, weight: sig.weight });
    }
  }

  let score = indicators.reduce((sum, i) => sum + i.weight, 0);

  // Mild dampening for benign business signals when threat score is low
  const safeMatches = SAFE_SIGNALS.filter((p) => p.test(text)).length;
  if (score < 25 && safeMatches >= 2) score = Math.max(0, score - 8);

  score = Math.min(100, score);

  const severity = severityFromScore(score);
  const threatType = classifyType(indicators);
  const confidence = Math.min(0.99, 0.45 + indicators.length * 0.1 + score / 250);

  const explanation = indicators.length === 0
    ? "No phishing, malware, or social engineering markers detected. The message reads as routine communication."
    : `This message is flagged as ${threatType.toLowerCase()} because it ${indicators
        .slice(0, 3)
        .map((i) => i.detail.toLowerCase().replace(/\.$/, ""))
        .join(", and ")}.`;

  return {
    id: crypto.randomUUID(),
    input: text,
    truncatedInput: text.length > 120 ? text.slice(0, 120) + "…" : text,
    threatType,
    severity,
    score,
    confidence,
    indicators,
    explanation,
    recommendation: recommendationFor(severity, threatType),
    timestamp: Date.now(),
  };
}

export const SEVERITY_COLOR: Record<Severity, string> = {
  Safe: "success",
  Low: "success",
  Medium: "warning",
  High: "danger",
  Critical: "danger",
};
