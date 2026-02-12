import type { SessionResult } from "../../types/api";

interface Props {
  result: SessionResult;
  onNewSession: () => void;
}

export default function ResultView({ result, onNewSession }: Props) {
  const { timingSummary, corrections, improvedBestAnswer, interviewTips } =
    result;

  return (
    <div className="result-view">
      <h2>Interview Results</h2>

      <section className="timing-cards">
        <div className="stat-card">
          <span className="stat-value">
            {timingSummary.avgResponseDelaySec.toFixed(1)}s
          </span>
          <span className="stat-label">Avg Response Delay</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{timingSummary.longPausesCount}</span>
          <span className="stat-label">Long Pauses</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{timingSummary.totalTurns}</span>
          <span className="stat-label">Total Turns</span>
        </div>
      </section>

      {corrections.length > 0 && (
        <section className="card">
          <h3>Corrections</h3>
          <ul className="corrections-list">
            {corrections.map((c, i) => (
              <li key={i}>
                <p>
                  <span className="original">"{c.original}"</span>
                  {" → "}
                  <span className="corrected">"{c.corrected}"</span>
                </p>
                <p className="reason">{c.reason}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h3>Improved Best Answer</h3>
        <p className="best-answer-question">
          <strong>Q:</strong> {improvedBestAnswer.question}
        </p>
        <p className="best-answer-text">
          <strong>A:</strong> {improvedBestAnswer.answer}
        </p>
      </section>

      {interviewTips.length > 0 && (
        <section className="card">
          <h3>Interview Tips</h3>
          <ul className="tips-list">
            {interviewTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      <button onClick={onNewSession}>Start New Session</button>
    </div>
  );
}
