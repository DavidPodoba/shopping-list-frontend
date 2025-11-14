import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ListDetailRoute from "./routes/ListDetailRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/lists/:listId" element={<ListDetailRoute />} />
        <Route path="*" element={<Navigate to="/lists/demo-1" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
