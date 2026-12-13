import { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Portfolio from "./pages/Portfolio";

const CredentialsPage = lazy(() => import("./pages/CredentialsPage"));

function App() {
  return (
    <Router>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Portfolio />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/credentials" element={<CredentialsPage />} />
          <Route path="/certificates" element={<CredentialsPage />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;