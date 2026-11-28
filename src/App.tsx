import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { Overview } from "./pages/Overview";
import { Transactions } from "./pages/Transactions";
import { Insights } from "./pages/Insights";
import { Reports } from "./pages/Reports";
import { TransactionsProvider } from "./state/TransactionsContext";

export default function App() {
  return (
    <BrowserRouter basename="/pulse-business-insights-dashboard">
      <TransactionsProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Overview />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="insights" element={<Insights />} />
            <Route path="reports" element={<Reports />} />
          </Route>
        </Routes>
      </TransactionsProvider>
    </BrowserRouter>
  );
}
