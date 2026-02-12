import { useNavigate } from "react-router-dom";
import StartSessionForm from "../features/session/StartSessionForm";
import { useCreateSession } from "../features/session/hooks";
import { saveSessionId } from "../utils/storage";
import { ApiRequestError } from "../api/client";

export default function StartSessionPage() {
  const navigate = useNavigate();
  const createSession = useCreateSession();

  function handleSubmit(values: {
    questionCount: number;
    allowFollowUps: boolean;
  }) {
    createSession.mutate(values, {
      onSuccess: (data) => {
        saveSessionId(data.sessionId);
        navigate(`/interview/${data.sessionId}`);
      },
    });
  }

  return (
    <div className="page">
      <h1>Interview Coach</h1>
      <StartSessionForm
        onSubmit={handleSubmit}
        isPending={createSession.isPending}
      />
      {createSession.isError && (
        <p className="error">
          {createSession.error instanceof ApiRequestError
            ? createSession.error.message
            : "Failed to create session"}
        </p>
      )}
    </div>
  );
}
