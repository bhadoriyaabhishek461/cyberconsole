import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { SeverityBadge } from "@/components/SeverityBadge";
import { awarenessScore, clearHistory, getHistory, getTraining } from "@/lib/storage";
import type { AnalysisResult } from "@/lib/analyzer";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { Trash2, ShieldAlert, ShieldCheck, Activity, Award } from "lucide-react";
import { toast } from "sonner";

const Dashboard = () => {
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [training, setTraining] = useState(getTraining());
  const [score, setScore] = useState(awarenessScore());

  useEffect(() => {
    const refresh = () => {
      setHistory(getHistory());
      setTraining(getTraining());
      setScore(awarenessScore());
    };
    refresh();
    window.addEventListener("cybershield:history-updated", refresh);
    window.addEventListener("cybershield:training-updated", refresh);
    return () => {
      window.removeEventListener("cybershield:history-updated", refresh);
      window.removeEventListener("cybershield:training-updated", refresh);
    };
  }, []);

  const stats = useMemo(() => {
    const total = history.length;
    const threats = history.filter((h) => h.severity !== "Safe").length;
    const safe = total - threats;
    const critical = history.filter((h) => h.severity === "Critical" || h.severity === "High").length;
    return { total, threats, safe, critical };
  }, [history]);

  const pieData = [
    { name: "Threats", value: stats.threats, fill: "hsl(var(--danger))" },
    { name: "Safe", value: stats.safe, fill: "hsl(var(--success))" },
  ];

  const barData = useMemo(() => {
    const buckets: Record<string, number> = { Safe: 0, Low: 0, Medium: 0, High: 0, Critical: 0 };
    history.forEach((h) => (buckets[h.severity] += 1));
    return Object.entries(buckets).map(([name, count]) => ({ name, count }));
  }, [history]);

  const accuracy = training.attempts ? Math.round((training.correct / training.attempts) * 100) : 0;

  return (
    <div className="min-h-dvh bg-void text-white">
      <Header />
      <main className="max-w-[1280px] mx-auto px-6 py-8 md:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter">
              Awareness Dashboard
            </h1>
            <p className="text-dim mt-2 font-medium">Your cyber-defense vitals at a glance.</p>
          </div>
          {history.length > 0 && (
            <button
              onClick={() => {
                clearHistory();
                toast.success("History cleared");
              }}
              className="self-start px-4 py-2 border-2 border-machined rounded-xl text-xs font-black uppercase tracking-widest text-dim hover:text-danger hover:border-danger transition-colors flex items-center gap-2"
            >
              <Trash2 className="size-3.5" strokeWidth={3} /> Clear History
            </button>
          )}
        </div>

        {/* Awareness score hero */}
        <section className="bg-plate border-4 border-machined rounded-3xl p-6 md:p-10 shadow-chunk mb-6 grid md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2">
            <div className="text-volt text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
              <Award className="size-3.5" strokeWidth={3} /> Awareness Score
            </div>
            <div className="flex items-baseline gap-3">
              <div className="text-7xl md:text-8xl font-black tabular-nums tracking-tighter text-volt leading-none">
                {score}
              </div>
              <div className="text-2xl text-dim font-bold">/ 100</div>
            </div>
            <div className="mt-5 h-3 bg-machined rounded-full overflow-hidden">
              <div
                className="h-full bg-volt transition-all duration-700"
                style={{ width: `${score}%` }}
              />
            </div>
            <p className="text-dim text-sm mt-3 font-medium text-pretty">
              {score >= 75
                ? "Elite operator. You're spotting threats with precision."
                : score >= 50
                ? "Solid baseline. Keep training to sharpen your reflex."
                : "Just getting started — run more scans and simulator drills."}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <StatTile label="Scans" value={stats.total} icon={Activity} color="text-white" />
            <StatTile label="Threats" value={stats.threats} icon={ShieldAlert} color="text-danger" />
            <StatTile label="Safe" value={stats.safe} icon={ShieldCheck} color="text-success" />
            <StatTile label="Drill Acc." value={`${accuracy}%`} icon={Award} color="text-volt" />
          </div>
        </section>

        {/* Charts */}
        <section className="grid lg:grid-cols-2 gap-6 mb-6">
          <ChartCard title="Threat vs Safe">
            {history.length === 0 ? (
              <EmptyChart message="Run scans to populate." />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" innerRadius={60} outerRadius={95} stroke="hsl(var(--void))" strokeWidth={4}>
                    {pieData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--plate))",
                      border: "2px solid hsl(var(--machined))",
                      borderRadius: 12,
                      fontFamily: "Outfit",
                      fontWeight: 700,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Severity Distribution">
            {history.length === 0 ? (
              <EmptyChart message="Run scans to populate." />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={barData}>
                  <XAxis dataKey="name" stroke="hsl(var(--dim))" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <YAxis stroke="hsl(var(--dim))" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    cursor={{ fill: "hsl(var(--machined))" }}
                    contentStyle={{
                      background: "hsl(var(--plate))",
                      border: "2px solid hsl(var(--machined))",
                      borderRadius: 12,
                      fontWeight: 700,
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--volt))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </section>

        {/* History table */}
        <section className="bg-plate border-2 border-machined rounded-3xl overflow-hidden">
          <div className="p-5 border-b border-machined flex justify-between items-center">
            <h2 className="text-lg font-black uppercase tracking-tight">Scan History</h2>
            <span className="text-dim text-xs font-mono">{history.length} entries</span>
          </div>
          {history.length === 0 ? (
            <div className="p-10 text-center text-dim">No scans yet. Head to the Analyzer.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-void/50">
                  <tr className="text-left text-dim text-[10px] font-black uppercase tracking-widest">
                    <th className="px-5 py-3">When</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Severity</th>
                    <th className="px-5 py-3">Score</th>
                    <th className="px-5 py-3">Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 25).map((h) => (
                    <tr key={h.id} className="border-t border-machined/50 hover:bg-machined/30">
                      <td className="px-5 py-3 text-dim font-mono text-xs">
                        {new Date(h.timestamp).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 font-bold">{h.threatType}</td>
                      <td className="px-5 py-3"><SeverityBadge severity={h.severity} /></td>
                      <td className="px-5 py-3 font-mono tabular-nums">{h.score}</td>
                      <td className="px-5 py-3 text-dim truncate max-w-[300px]">{h.truncatedInput}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

function StatTile({ label, value, icon: Icon, color }: { label: string; value: string | number; icon: React.ElementType; color: string }) {
  return (
    <div className="bg-void border-2 border-machined rounded-2xl p-4">
      <Icon className={`size-4 ${color} mb-2`} strokeWidth={3} />
      <div className="text-2xl font-black tabular-nums">{value}</div>
      <div className="text-dim text-[10px] font-bold uppercase tracking-widest">{label}</div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-plate border-2 border-machined rounded-3xl p-6">
      <h3 className="text-sm font-black uppercase tracking-widest mb-4 text-dim">{title}</h3>
      {children}
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return <div className="h-[240px] flex items-center justify-center text-dim text-sm">{message}</div>;
}

export default Dashboard;
