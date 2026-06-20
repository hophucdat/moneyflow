import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import FormPage from "./pages/FormPage";
import ListPage from "./pages/ListPage";
import LoginPage from "./pages/LoginPage";

import { useAuth } from "./context/AuthContext";

function App() {
  const { user, loading } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") !== "light";
  });

  useEffect(() => {
    const html = document.documentElement;

    if (darkMode) {
      html.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      html.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  // =========================
  // LOADING AUTH
  // =========================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white">
        ⏳ Đang kiểm tra đăng nhập...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "12px",
            background: darkMode ? "#1e293b" : "#ffffff",
            color: darkMode ? "#ffffff" : "#0f172a",
            border: darkMode
              ? "1px solid #334155"
              : "1px solid #e2e8f0",
          },
        }}
      />

      {/* =========================
          CHƯA LOGIN → LOGIN PAGE
      ========================= */}
      {!user ? (
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        /* =========================
            ĐÃ LOGIN → APP
        ========================= */
        <div className="min-h-screen flex transition-all duration-300 bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-white">
          
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          <div className="flex-1 min-w-0">
            <Header
              onMenuClick={() => setSidebarOpen(true)}
              darkMode={darkMode}
              onToggleDarkMode={toggleDarkMode}
            />

            <main className="p-4 md:p-6">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/form" element={<FormPage />} />
                <Route path="/list" element={<ListPage />} />
                <Route path="/edit/:id" element={<FormPage />} />

                {/* redirect login nếu đã login */}
                <Route path="/login" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;