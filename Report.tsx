import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { awarenessScore, getHistory, getTraining } from "@/lib/storage";
import { jsPDF } from "jspdf";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";

const Report = () => {
  const [history, setHistory] = useState(getHistory());
  const [training, setTraining] = useState(getTraining());

  useEffect(() => {
    const refresh = () => {
      setHistory(getHistory());
      setTraining(getTraining());
    };
    window.addEventListener("cybershield:history-updated", refresh);
    window.addEventListener("cybershield:training-updated", refresh);
    return () => {
      window.removeEventListener("cybershield:history-updated", refresh);
      window.removeEventListener("cybershield:training-updated", refresh);
    };
  }, []);

  const score = awarenessScore();
  const threats = history.filter((h) => h.severity !== "Safe").length;
  const accuracy = training.attempts ? Math.round((training.correct / training.attempts) * 100) : 0;

  const downloadPDF = () => {
    const doc = new jsPDF();
    const margin = 15;
    let y = 20;

    // Header
    doc.setFillColor(13, 13, 13);
    doc.rect(0, 0, 210, 30, "F");
    doc.setTextColor(212, 255, 0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("CYBERSHIELD AI", margin, 18);
    doc.setFontSize(10);
    doc.setTextColor(180, 180, 180);
    doc.text("Awareness Report", margin, 25);

    y = 45;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, y);
    y += 12;

    // Awareness score
    doc.setFillColor(245, 245, 245);
    doc.rect(margin, y, 180, 28, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text("AWARENESS SCORE", margin + 5, y + 8);
    doc.setFontSize(28);
    doc.setTextColor(0, 0, 0);
    doc.text(`${score} / 100`, margin + 5, y + 22);
    y += 38;

    // Stats
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Activity Summary", margin, y);
    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`• Total scans performed: ${history.length}`, margin, y); y += 6;
    doc.text(`• Threats detected: ${threats}`, margin, y); y += 6;
    doc.text(`• Safe messages: ${history.length - threats}`, margin, y); y += 6;
    doc.text(`• Simulator attempts: ${training.attempts}`, margin, y); y += 6;
    doc.text(`• Simulator accuracy: ${accuracy}%`, margin, y); y += 6;
    doc.text(`• XP earned: ${training.xp}`, margin, y); y += 12;

    // Recommendations
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Recommendations", margin, y);
    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const recs = [
      "Always verify sender addresses character-by-character.",
      "Hover links to inspect the true destination before clicking.",
      "Never share passwords, OTPs, or financial info via email.",
      "Report suspicious messages to your security team.",
      "Run the simulator weekly to keep reflexes sharp.",
    ];
    recs.forEach((r) => {
      doc.text(`• ${r}`, margin, y);
      y += 6;
    });

    // Recent history
    if (history.length > 0) {
      y += 6;
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text("Recent Threat History", margin, y);
      y += 8;
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");

      history.slice(0, 12).forEach((h) => {
        if (y > 270) { doc.addPage(); y = 20; }
        const date = new Date(h.timestamp).toLocaleDateString();
        doc.setFont("helvetica", "bold");
        doc.text(`[${h.severity.toUpperCase()}]`, margin, y);
        doc.setFont("helvetica", "normal");
        doc.text(`${h.threatType} — score ${h.score}  (${date})`, margin + 25, y);
        y += 5;
        const preview = doc.splitTextToSize(h.truncatedInput, 175);
        doc.setTextColor(110, 110, 110);
        doc.text(preview.slice(0, 2), margin + 4, y);
        doc.setTextColor(0, 0, 0);
        y += preview.slice(0, 2).length * 4 + 3;
      });
    }

    doc.save(`cybershield-report-${Date.now()}.pdf`);
    toast.success("Report downloaded");
  };

  return (
    <div className="min-h-dvh bg-void text-white">
      <Header />
      <main className="max-w-[1280px] mx-auto px-6 py-8 md:py-12">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-2">
          Export Report
        </h1>
        <p className="text-dim font-medium mb-8">
          Generate a shareable PDF of your awareness posture.
        </p>

        <div className="bg-plate border-4 border-machined rounded-3xl p-8 md:p-10 shadow-chunk">
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Stat label="Awareness Score" value={`${score}/100`} accent />
            <Stat label="Total Scans" value={history.length} />
            <Stat label="Drill Accuracy" value={`${accuracy}%`} />
          </div>

          <div className="bg-void border-2 border-machined rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <FileText className="size-5 text-volt" strokeWidth={2.5} />
              <h2 className="font-black uppercase tracking-widest text-sm">Report Includes</h2>
            </div>
            <ul className="grid sm:grid-cols-2 gap-2 text-sm text-white/80 font-medium">
              <li>→ Current awareness score</li>
              <li>→ Activity & threat summary</li>
              <li>→ Personalized recommendations</li>
              <li>→ Recent scan history</li>
            </ul>
          </div>

          <button
            onClick={downloadPDF}
            className="w-full md:w-auto bg-volt text-void font-black uppercase tracking-widest px-8 py-4 rounded-xl shadow-chunk-sm hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3"
          >
            <Download className="size-5" strokeWidth={3} /> Download PDF Report
          </button>
        </div>
      </main>
    </div>
  );
};

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className="bg-void border-2 border-machined rounded-2xl p-5">
      <div className="text-dim text-[10px] font-black uppercase tracking-widest mb-2">{label}</div>
      <div className={`text-3xl font-black tabular-nums ${accent ? "text-volt" : "text-white"}`}>
        {value}
      </div>
    </div>
  );
}

export default Report;
