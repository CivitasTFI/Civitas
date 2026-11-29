import { BrowserRouter } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import AppRoutes from "./routes/AppRoutes";
import "./styles/global.css";
import { RoleProvider } from "./context/RoleContext";

export default function App() {
  return (
    <BrowserRouter>
      <RoleProvider>
        <AppLayout>
          <AppRoutes />
        </AppLayout>
      </RoleProvider>
    </BrowserRouter>
  );
}
