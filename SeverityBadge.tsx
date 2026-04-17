import type { Severity } from "@/lib/analyzer";

const styles: Record<Severity, string> = {
  Safe: "bg-success text-success-foreground",
  Low: "bg-success/80 text-success-foreground",
  Medium: "bg-warning text-warning-foreground",
  High: "bg-danger text-white",
  Critical: "bg-danger text-white animate-pulse-volt",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-block px-3 py-1 rounded-md text-xs font-black uppercase tracking-widest ${styles[severity]}`}
    >
      {severity === "Safe" ? "Clean" : severity}
    </span>
  );
}
