import { Navigate, Route, Routes, useLocation } from "react-router";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";
import PasswordRecoveryPage from "../pages/PasswordRecoveryPage";
import PlaceholderPage from "../pages/PlaceholderPage";
import ProfilePage from "../pages/ProfilePage";
import UnidadDetailPage from "../pages/UnidadDetailPage";
import UnidadFormPage from "../pages/UnidadFormPage";
import UnidadesPage from "../pages/UnidadesPage";
import ProfesionalDetailPage from "../pages/ProfesionalDetailPage";
import ProfesionalFormPage from "../pages/ProfesionalFormPage";
import ProfesionalesPage from "../pages/ProfesionalesPage";
import RegisterPage from "../pages/RegisterPage";
import ReclamosPage from "../pages/ReclamosPage";
import ReclamoFormPage from "../pages/ReclamoFormPage";
import ReclamoDetailPage from "../pages/ReclamoDetailPage";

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
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegisterPage />} />
      <Route path="/recuperar-contrasena" element={<PasswordRecoveryPage />} />
      <Route path="/consorcios" element={<PlaceholderPage title="Consorcios" />} />
      <Route path="/unidades" element={<UnidadesPage />} />
      <Route path="/unidades/nueva" element={<UnidadFormPage />} />
      <Route path="/unidades/:id" element={<UnidadDetailPage />} />
      <Route path="/unidades/:id/editar" element={<UnidadFormPage />} />
      <Route path="/residentes" element={<PlaceholderPage title="Residentes" />} />
      <Route path="/profesionales" element={<ProfesionalesPage />} />
      <Route path="/profesionales/nueva" element={<ProfesionalFormPage />} />
      <Route path="/profesionales/:id" element={<ProfesionalDetailPage />} />
      <Route path="/profesionales/:id/editar" element={<ProfesionalFormPage />} />
      <Route path="/reclamos" element={<ReclamosPage />} />
      <Route path="/reclamos/nuevo" element={<ReclamoFormPage />} />
      <Route path="/reclamos/:id" element={<ReclamoDetailPage />} />
      <Route path="/reclamos/:id/editar" element={<ReclamoFormPage />} />

      <Route path="/perfil" element={<ProfilePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
