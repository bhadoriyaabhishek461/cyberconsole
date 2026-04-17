import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { getTraining, recordTraining } from "@/lib/storage";
import { Check, X, Flame, Trophy, RotateCw } from "lucide-react";
import { toast } from "sonner";

interface Scenario {
  title: string;
  body: string;
  isPhishing: boolean;
  explain: string;
}

const SCENARIOS: Scenario[] = [
  {
    title: "Email from 'IT Support'",
    body: "From: it-support@compny-helpdesk.com\nSubject: Mailbox quota exceeded — verify within 24 hrs\n\nDear user, your mailbox is at 99% capacity. Click here to validate your account or service will be suspended.",
    isPhishing: true,
    explain: "Misspelled domain ('compny'), generic salutation, urgency, and fake quota threat — classic credential phishing.",
  },
  {
    title: "Calendar invite from manager",
    body: "From: sarah.chen@yourcompany.com\nSubject: Q3 planning — Tuesday 10am\n\nHey team, I've added the Q3 planning sync to your calendars. Agenda attached.",
    isPhishing: false,
    explain: "Known internal sender, specific context, no urgency, no credential request. Routine business message.",
  },
  {
    title: "DM from 'CEO'",
    body: "From: ceo.gregory@gmail.com\nSubject: Quick favor — confidential\n\nAre you at your desk? I need you to buy 5 x $500 Apple gift cards for client gifts. I'll reimburse later. Don't tell anyone.",
    isPhishing: true,
    explain: "CEO impersonation via Gmail (not corporate domain), gift-card payment, secrecy clause — textbook BEC fraud.",
  },
  {
    title: "Shipping notification",
    body: "From: track@delivery-update-now.net\nSubject: Package on hold — pay $2.99 redelivery fee\n\nClick http://192.168.1.1/redeliver to release your package.",
    isPhishing: true,
    explain: "Suspicious domain, raw IP link, small fee bait — smishing/phishing for card details.",
  },
  {
    title: "Newsletter",
    body: "From: news@medium.com\nSubject: Your weekly digest\n\nHere are this week's top stories curated for you.",
    isPhishing: false,
    explain: "Legitimate sender, no action required, no credential or financial request.",
  },
];

const Simulator = () => {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * SCENARIOS.length));
  const [answered, setAnswered] = useState<null | boolean>(null);
  const [stats, setStats] = useState(getTraining());

  useEffect(() => {
    const refresh = () => setStats(getTraining());
    window.addEventListener("cybershield:training-updated", refresh);
    return () => window.removeEventListener("cybershield:training-updated", refresh);
  }, []);

  const scenario = SCENARIOS[index];

  const answer = (saidPhishing: boolean) => {
    if (answered !== null) return;
    const correct = saidPhishing === scenario.isPhishing;
    recordTraining(correct);
    setAnswered(correct);
    if (correct) toast.success("+10 XP — sharp eye!");
    else toast.error("Missed this one — review the breakdown");
  };

  const next = () => {
    let n = index;
    while (n === index) n = Math.floor(Math.random() * SCENARIOS.length);
    setIndex(n);
    setAnswered(null);
  };

  const accuracy = stats.attempts ? Math.round((stats.correct / stats.attempts) * 100) : 0;

  return (
    <div className="min-h-dvh bg-void text-white">
      <Header />
      <main className="max-w-[1280px] mx-auto px-6 py-8 md:py-12">
        <div className="mb-8">
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter">
            Phishing Simulator
          </h1>
          <p className="text-dim mt-2 font-medium">
            Train your reflex. Spot the bait. Earn XP.
          </p>
        </div>

        <section className="grid lg:grid-cols-3 gap-6">
          {/* Scenario card */}
          <div className="lg:col-span-2 bg-plate border-4 border-machined rounded-3xl p-6 md:p-8 shadow-chunk">
            <div className="flex items-center justify-between mb-4">
              <span className="text-volt text-[10px] font-black uppercase tracking-widest">
                Scenario
              </span>
              <span className="text-dim text-xs font-mono">+10 XP</span>
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tight mb-4">
              {scenario.title}
            </h2>

            <div className="bg-void border-2 border-machined rounded-xl p-5 font-mono text-sm whitespace-pre-wrap text-white/90 mb-6 leading-relaxed">
              {scenario.body}
            </div>

            {answered === null ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => answer(false)}
                  className="bg-success text-success-foreground font-black uppercase tracking-widest py-4 rounded-xl shadow-chunk-sm hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-2"
                >
                  <Check className="size-5" strokeWidth={3} /> Safe
                </button>
                <button
                  onClick={() => answer(true)}
                  className="bg-danger text-white font-black uppercase tracking-widest py-4 rounded-xl shadow-chunk-sm hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-2"
                >
                  <X className="size-5" strokeWidth={3} /> Phishing
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div
                  className={`p-5 rounded-xl border-2 ${
                    answered ? "bg-success/10 border-success" : "bg-danger/10 border-danger"
                  }`}
                >
                  <div className={`font-black uppercase tracking-widest text-sm mb-2 ${answered ? "text-success" : "text-danger"}`}>
                    {answered ? "✓ Correct" : "✗ Incorrect"} — Was{" "}
                    {scenario.isPhishing ? "Phishing" : "Safe"}
                  </div>
                  <p className="text-white/90 text-sm font-medium text-pretty">{scenario.explain}</p>
                </div>
                <button
                  onClick={next}
                  className="bg-volt text-void font-black uppercase tracking-widest py-3 rounded-xl shadow-chunk-sm hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-2"
                >
                  <RotateCw className="size-4" strokeWidth={3} /> Next Drill
                </button>
              </div>
            )}
          </div>

          {/* Side stats */}
          <div className="flex flex-col gap-4">
            <div className="bg-plate border-2 border-machined rounded-2xl p-5">
              <div className="flex items-center gap-2 text-volt text-[10px] font-black uppercase tracking-widest mb-3">
                <Trophy className="size-3.5" strokeWidth={3} /> XP Earned
              </div>
              <div className="text-5xl font-black tabular-nums text-volt">{stats.xp}</div>
            </div>
            <div className="bg-plate border-2 border-machined rounded-2xl p-5">
              <div className="flex items-center gap-2 text-volt text-[10px] font-black uppercase tracking-widest mb-3">
                <Flame className="size-3.5" strokeWidth={3} /> Streak
              </div>
              <div className="text-5xl font-black tabular-nums">{stats.streak}</div>
              <div className="text-dim text-xs font-bold mt-1 uppercase tracking-widest">in a row</div>
            </div>
            <div className="bg-plate border-2 border-machined rounded-2xl p-5">
              <div className="text-dim text-[10px] font-black uppercase tracking-widest mb-3">
                Accuracy
              </div>
              <div className="text-3xl font-black tabular-nums">
                {accuracy}<span className="text-dim text-xl">%</span>
              </div>
              <div className="mt-3 h-2 bg-machined rounded-full overflow-hidden">
                <div className="h-full bg-volt transition-all" style={{ width: `${accuracy}%` }} />
              </div>
              <div className="text-dim text-xs font-mono mt-2">
                {stats.correct} / {stats.attempts} drills
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Simulator;
