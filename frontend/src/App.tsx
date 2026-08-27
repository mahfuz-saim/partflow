import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import OfficeHome from "./pages/OfficeHome";
import VanDetail from "./pages/VanDetail";
import JobDetail from "./pages/JobDetail";
import TechClose from "./pages/TechClose";
import InvoiceDraft from "./pages/InvoiceDraft";
import WhoHas from "./pages/WhoHas";
import ClosingQuestion from "./pages/ClosingQuestion";

export default function App() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<OfficeHome />} />
          <Route path="/vans/:vanId" element={<VanDetail />} />
          <Route path="/jobs/:jobId" element={<JobDetail />} />
          <Route path="/tech" element={<TechClose />} />
          <Route path="/jobs/:jobId/invoice" element={<InvoiceDraft />} />
          <Route path="/who-has" element={<WhoHas />} />
          <Route path="/end" element={<ClosingQuestion />} />
          <Route path="*" element={<OfficeHome />} />
        </Routes>
      </main>
    </div>
  );
}
