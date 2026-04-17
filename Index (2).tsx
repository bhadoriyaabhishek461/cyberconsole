import { useState } from "react";
import { Header } from "@/components/Header";
import { ResultCard } from "@/components/ResultCard";
import { analyze, type AnalysisResult } from "@/lib/analyzer";
import { addToHistory } from "@/lib/storage";
import { Zap, Sparkles } from "lucide-react";
import { toast } from "sonner";

const SAMPLES = [
  {
    label: "Phishing email",
    text: "URGENT: Your account will be suspended in 24 hours. Please click here to verify your password immediately: http://secure-billing-update.com/login",
  },
  {
    label: "CEO scam",
    text: "Hi, this is the CEO. I need you to urgently process a wire transfer of $25,000 today. Reply with your phone number, this is confidential.",
  },
  {
    label: "Safe message",
    text: "Hi team, the project review meeting is scheduled for tomorrow at 2pm. Please review the agenda I shared. Thanks!",
  },
];

const Index = () => {
  const [text, setText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = () => {
    if (!text.trim()) {
      toast.error("Paste an email, URL, or message first");
      return;
    }
    setLoading(true);
    // Tiny delay for the "scanning" feel
    setTimeout(() => {
      const r = analyze(text);
      setResult(r);
      addToHistory(r);
      setLoading(false);
      toast.success(`Scan complete — ${r.severity}`);
    }, 600);
  };

  return (
    <div className="min-h-dvh bg-void text-white">
      <Header />

      <main className="max-w-[1280px] mx-auto px-6 py-8 md:py-12">
        {/* Hero */}
        <section className="mb-10 md:mb-14">
          <div className="inline-flex items-center gap-2 bg-machined border border-white/10 rounded-full px-3 py-1 mb-5">
            <Sparkles className="size-3.5 text-volt" strokeWidth={3} />
            <span className="text-[10px] font-black uppercase tracking-widest text-dim">
              ML-Powered Threat Detection
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] text-balance mb-4">
            Spot the threat<span className="text-volt">.</span>
            <br />
            Train the reflex<span className="text-volt">.</span>
          </h1>
          <p className="text-dim text-base md:text-lg max-w-2xl text-pretty">
            Paste any suspicious email, URL, or message. CyberShield AI breaks down the
            attack pattern in plain English and tracks your awareness over time.
          </p>
        </section>

        {/* Analyzer */}
        <section className="grid lg:grid-cols-5 gap-6 mb-10">
          <div className="lg:col-span-3 bg-plate border-4 border-machined rounded-3xl p-6 md:p-8 shadow-chunk">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                The Forge
              </h2>
              <span className="px-3 py-1 bg-machined text-dim text-[10px] font-black uppercase tracking-widest rounded-md">
                Ready
              </span>
            </div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste suspicious email header, URL, or message body here..."
              className="w-full h-44 bg-void border-2 border-machined rounded-xl p-4 text-white placeholder:text-dim font-mono text-sm resize-none focus:outline-none focus:border-volt transition-colors"
            />

            <div className="flex flex-wrap gap-2 mt-3">
              {SAMPLES.map((s) => (
                <button
                  key={s.label}
                  onClick={() => setText(s.text)}
                  className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 bg-machined text-dim hover:text-volt hover:border-volt border border-transparent rounded-md transition-colors"
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex justify-end mt-5">
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="bg-volt text-void font-black uppercase tracking-widest px-6 md:px-8 py-3 md:py-4 rounded-xl shadow-chunk-sm hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-2 disabled:opacity-60"
              >
                <Zap className="size-4" strokeWidth={3} />
                {loading ? "Scanning..." : "Analyze Threat"}
              </button>
            </div>
          </div>

          {/* Side info */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="bg-plate border-2 border-machined rounded-2xl p-5">
              <div className="text-volt text-[10px] font-black uppercase tracking-widest mb-2">
                What it detects
              </div>
              <ul className="space-y-2 text-sm text-white/80 font-medium">
                <li>→ Phishing & credential harvesting</li>
                <li>→ Social engineering / BEC</li>
                <li>→ Malware-laden attachments</li>
                <li>→ Suspicious or lookalike URLs</li>
                <li>→ Fraud & advance-fee scams</li>
              </ul>
            </div>
            <div className="bg-plate border-2 border-machined rounded-2xl p-5">
              <div className="text-volt text-[10px] font-black uppercase tracking-widest mb-2">
                How it works
              </div>
              <p className="text-sm text-white/70 font-medium text-pretty">
                Weighted pattern scoring across 16 attack vectors produces a 0–100 risk
                score. Every detection is explained in plain English — no jargon.
              </p>
            </div>
          </div>
        </section>

        {/* Result */}
        {result && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-widest text-dim mb-4">
              ▸ Diagnostic Result
            </h2>
            <ResultCard result={result} />
          </section>
        )}

        {!result && (
          <section className="bg-plate/50 border-2 border-dashed border-machined rounded-3xl p-12 text-center">
            <div className="size-14 mx-auto mb-3 bg-machined rounded-2xl flex items-center justify-center">
              <Zap className="size-6 text-dim" />
            </div>
            <p className="text-dim font-medium">Paste a sample above to see the breakdown.</p>
          </section>
        )}
      </main>
    </div>
  );
};

export default Index;
