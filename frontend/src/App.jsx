import { useEffect, useState } from "react";
import { apiFetch } from "./api";
import { DarkModeProvider } from "./hooks/useDarkMode";
import { Header } from "./components/Header";
import { StatsBar } from "./components/StatsBar";
import { TabNav } from "./components/TabNav";
import { PatientsSection } from "./components/PatientsSection";
import { ConsultationsSection } from "./components/ConsultationsSection";
import { Alert } from "./components/UI";

function AppContent() {
  const [tab, setTab] = useState("patients");
  const [globalError, setGlobalError] = useState("");

  // Totals for the stats bar — fetched once with page_size=1 so we get the count cheaply
  const [patientCount, setPatientCount] = useState(0);
  const [consultationCount, setConsultationCount] = useState(0);


  const tabs = [
    { id: "patients", icon: "👤", label: "Patients", count: patientCount },
    {
      id: "consultations",
      icon: "📋",
      label: "Consultations",
      count: consultationCount,
    },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(14,165,233,0.06),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(14,165,233,0.08),transparent)]" />
      </div>

      <Header />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 relative">
        {globalError && (
          <Alert
            type="error"
            msg={globalError}
            onClose={() => setGlobalError("")}
          />
        )}

        <StatsBar
          patientCount={patientCount}
          consultationCount={consultationCount}
        />

        <TabNav tabs={tabs} active={tab} onChange={setTab} />

        {tab === "patients" ? (
          <PatientsSection onCountChange={setPatientCount} />
        ) : (
          <ConsultationsSection onCountChange={setConsultationCount} />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <DarkModeProvider>
      <AppContent />
    </DarkModeProvider>
  );
}
