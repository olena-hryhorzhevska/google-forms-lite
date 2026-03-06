import { Navigate, Route, Routes } from "react-router-dom";
import { Header } from "../widgets/Header/Header";
import { HomePage } from "../pages/HomePage/HomePage";
import { NewFormPage } from "../pages/NewFormPage/NewFormPage";
import { FillFormPage } from "../pages/FillFormPage/FillFormPage";
import { ResponsesPage } from "../pages/ResponsesPage/ResponsesPage";

export function AppRoutes() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/forms/new" element={<NewFormPage />} />
          <Route path="/forms/:id/fill" element={<FillFormPage />} />
          <Route path="/forms/:id/responses" element={<ResponsesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
