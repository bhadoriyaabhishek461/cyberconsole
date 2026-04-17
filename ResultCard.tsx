import type { AnalysisResult } from "@/lib/analyzer";
import { SeverityBadge } from "./SeverityBadge";
import { AlertTriangle, ShieldCheck, Lightbulb } from "lucide-react";

export function ResultCard({ result }: { result: AnalysisResult }) {
  const isThreat = result.severity !== "Safe";
  const cardStyle = isThreat
    ? "bg-[hsl(4_60%_8%)] border-danger shadow-danger"
    : "bg-[hsl(152_50%_8%)] border-success shadow-chunk";

  return (
    <div className={`border-4 rounded-3xl p-6 md:p-8 relative overflow-hidden ${cardStyle}`}>
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-white/5 to-transparent pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
        <div className="flex flex-col gap-3">
          <SeverityBadge severity={result.severity} />
          <div className="flex items-center gap-3">
            {isThreat ? (
              <AlertTriangle className="size-7 text-danger shrink-0" strokeWidth={2.5} />
            ) : (
              <ShieldCheck className="size-7 text-success shrink-0" strokeWidth={2.5} />
            )}
            <h3 className="text-2xl md:text-3xl font-black tracking-tight uppercase text-balance">
              {result.threatType === "Safe" ? "All Clear" : result.threatType}
            </h3>
          </div>
          <p className="text-dim text-sm font-medium font-mono">
            confidence: {(result.confidence * 100).toFixed(0)}%
          </p>
        </div>
        <div className="text-right">
          <div className={`text-6xl font-black tabular-nums tracking-tighter leading-none ${isThreat ? "text-danger" : "text-success"}`}>
            {result.score}
          </div>
          <div className="text-dim text-xs font-bold uppercase tracking-widest mt-1">Risk Score</div>
        </div>
      </div>

      {/* AI explanation */}
      <div className="bg-void/60 border border-white/10 rounded-2xl p-5 mb-6">
        <div className="text-volt text-xs font-black uppercase tracking-widest mb-2">AI Explanation</div>
        <p className="text-white/90 text-base font-medium leading-relaxed text-pretty">
          {result.explanation}
        </p>
      </div>

      {/* Indicators */}
      {result.indicators.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-3 mb-6">
          {result.indicators.map((ind, i) => (
            <div key={i} className="bg-void/50 border border-white/10 p-4 rounded-xl">
              <div className="flex items-start justify-between gap-2 mb-1">
                <span className="text-danger font-black text-xs uppercase tracking-widest">
                  [!] {ind.label}
                </span>
                <span className="text-dim text-[10px] font-mono">+{ind.weight}</span>
              </div>
              <p className="text-sm text-white/80 text-pretty">{ind.detail}</p>
            </div>
          ))}
        </div>
      )}

      {/* Recommendation */}
      <div className="bg-volt/10 border-2 border-volt/30 rounded-2xl p-5 flex gap-3 items-start">
        <Lightbulb className="size-5 text-volt shrink-0 mt-0.5" strokeWidth={2.5} />
        <div>
          <div className="text-volt text-xs font-black uppercase tracking-widest mb-1">Recommendation</div>
          <p className="text-white/90 text-sm font-medium text-pretty">{result.recommendation}</p>
        </div>
      </div>
    </div>
  );
}
