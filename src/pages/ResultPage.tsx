import { useParams, useNavigate } from "react-router-dom";
import ResultView from "../features/session/ResultView";
import { useResult } from "../features/session/hooks";
import { clearSessionId } from "../utils/storage";
import { ApiRequestError } from "../api/client";

export default function ResultPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useResult(sessionId ?? null);

  function handleNewSession() {
    clearSessionId();
    navigate("/");
  }

  if (isLoading) {
    return (
      <div className="page">
        <div className="spinner" />
        <p>Loading results…</p>
      </div>
    );
  }

  if (isError) {
    const is404 = error instanceof ApiRequestError && error.status === 404;
    return (
      <div className="page">
        <div className="card">
          <p className="error">
            {is404 ? "Session not found." : (error as Error).message}
          </p>
          <button onClick={handleNewSession}>Start a New Session</button>
        </div>
      </div>
    );
  }

  if (!data?.result) {
    return (
      <div className="page">
        <div className="card">
          <p>No results yet — the session is still in progress.</p>
          <button onClick={() => navigate(`/interview/${sessionId}`)}>
            Continue Interview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <ResultView result={data.result} onNewSession={handleNewSession} />
    </div>
  );
}
