import { Route, Routes } from "react-router";
import HomePage from "../pages/HomePage";
import NotFoundPage from "../pages/NotFoundPage";
import PlaceholderPage from "../pages/PlaceholderPage";
import ProfilePage from "../pages/ProfilePage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/consorcios" element={<PlaceholderPage title="Consorcios" />} />
      <Route
        path="/unidades"
        element={<PlaceholderPage title="Unidades funcionales" />}
      />
      <Route path="/residentes" element={<PlaceholderPage title="Residentes" />} />
      <Route
        path="/profesionales"
        element={<PlaceholderPage title="Profesionales" />}
      />
      <Route path="/reclamos" element={<PlaceholderPage title="Reclamos" />} />
      <Route path="/perfil" element={<ProfilePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
