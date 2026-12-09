import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Portfolio from "./pages/Portfolio";
import CredentialsPage from "./pages/CredentialsPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Portfolio />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/credentials" element={<CredentialsPage />} />
        <Route path="/certificates" element={<CredentialsPage />} />
      </Routes>
    </Router>
  );
}

export default App;