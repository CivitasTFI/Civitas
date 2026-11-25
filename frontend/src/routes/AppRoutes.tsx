import { Navigate, Route, Routes, useLocation } from "react-router";
import {Home} from "../pages/Home";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";
import PasswordRecoveryPage from "../pages/PasswordRecoveryPage";
import PlaceholderPage from "../pages/PlaceholderPage";
import ProfilePage from "../pages/ProfilePage";
import UnidadDetailPage from "../pages/UnidadDetailPage";
import UnidadFormPage from "../pages/UnidadFormPage";
import UnidadesPage from "../pages/UnidadesPage";
import RegisterPage from "../pages/RegisterPage";
import ResidentesPage from "../pages/ResidentesPage";
import ResidenteDetailPage from "../pages/ResidenteDetailPage";
import ResidenteFormPage from "../pages/ResidenteFormPage";
import ResidenteDashboard from "../pages/ResidenteDashboard";

export default function AppRoutes() {
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, "") || "/";

  if (pathname !== location.pathname) {
    return (
      <Navigate
        to={{ pathname, search: location.search, hash: location.hash }}
        state={location.state}
        replace
      />
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegisterPage />} />
      <Route path="/recuperar-contrasena" element={<PasswordRecoveryPage />} />
      <Route path="/consorcios" element={<PlaceholderPage title="Consorcios" />} />
      <Route path="/unidades" element={<UnidadesPage />} />
      <Route path="/unidades/nueva" element={<UnidadFormPage />} />
      <Route path="/unidades/:id" element={<UnidadDetailPage />} />
      <Route path="/unidades/:id/editar" element={<UnidadFormPage />} />
      <Route path="/residentes" element={<ResidentesPage />} />
      <Route path="/residentes/nuevo" element={<ResidenteFormPage />} />
      <Route path="/residentes/:id" element={<ResidenteDetailPage />} />
      <Route path="/residentes/:id/editar" element={<ResidenteFormPage />} />
      <Route path="/profesionales" element={<PlaceholderPage title="Profesionales" />}/>
      <Route path="/reclamos" element={<PlaceholderPage title="Reclamos" />} />
      <Route path="/perfil" element={<ProfilePage />} />

      <Route path="/portal-residente" element={<ResidenteDashboard />} />
      <Route path="/mis-expensas" element={<PlaceholderPage title="Mis Expensas" />} />
      <Route path="/reservas" element={<PlaceholderPage title="Reservas" />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
