import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import StartSessionPage from "./pages/StartSessionPage";
import InterviewPage from "./pages/InterviewPage";
import ResultPage from "./pages/ResultPage";
import { loadSessionId } from "./utils/storage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false },
  },
});

function SessionResumer() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Only auto-resume when at the root path
    if (location.pathname !== "/") return;
    const savedId = loadSessionId();
    if (savedId) {
      navigate(`/interview/${savedId}`, { replace: true });
    }
  }, [navigate, location.pathname]);

  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <SessionResumer />
        <Routes>
          <Route path="/" element={<StartSessionPage />} />
          <Route
            path="/interview/:sessionId"
            element={<InterviewPage />}
          />
          <Route path="/result/:sessionId" element={<ResultPage />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
