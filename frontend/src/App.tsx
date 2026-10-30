import { BrowserRouter } from "react-router";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
        <AppRoutes />
      </main>
    </BrowserRouter>
  );
}
