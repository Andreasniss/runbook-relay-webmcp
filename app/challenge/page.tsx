import Link from "next/link";
import { ArrowLeft, GitPullRequestArrow } from "lucide-react";
import Challenge from "./challenge";
import "./challenge.css";

export const metadata = {
  title: "Incident challenge | Runbook Relay",
  description: "Predict what happens after a lost reply, a partial failure and a traffic shift. Compare your answers with recorded control-plane tests.",
};

export default function ChallengePage() {
  return (
    <div className="control-room incident-challenge">
      <header className="topbar">
        <Link href="/" className="brand">
          <div className="brand-mark"><GitPullRequestArrow size={18} /></div>
          <div><strong>Runbook Relay</strong><span>Incident challenge</span></div>
        </Link>
        <Link href="/" className="back-link"><ArrowLeft size={16} /> Guided demo</Link>
      </header>
      <main>
        <h1>Can we close the incident?</h1>
        <p>Make a prediction in each of three independent incidents. Compare your answer with the recorded result. Your choices leave the simulator untouched.</p>
        <Challenge />
        <p className="challenge-note">
          These tests use synthetic incidents and local SQLite. No live agent or production service runs here.{" "}
          <a href="https://github.com/Andreasniss/runbook-relay-webmcp/tree/main/evals/control-plane">Reproduce the tests</a>
        </p>
      </main>
    </div>
  );
}
