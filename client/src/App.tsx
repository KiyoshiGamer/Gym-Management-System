import { useState } from "react";
import type { LoginResponse } from "@shared/types/auth";
import { ThemeProvider } from "./context/ThemeContext";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

type AuthView = "login" | "register";

export function App() {
  const [session, setSession] = useState<LoginResponse | null>(null);
  const [authView, setAuthView] = useState<AuthView>("login");

  function handleSignOut() {
    setSession(null);
    setAuthView("login");
  }

  return (
    <ThemeProvider>
      {session ? (
        <DashboardPage session={session} onSignOut={handleSignOut} />
      ) : authView === "register" ? (
        <RegisterPage
          onRegisterSuccess={setSession}
          onNavigateToLogin={() => setAuthView("login")}
        />
      ) : (
        <LoginPage
          onLoginSuccess={setSession}
          onNavigateToRegister={() => setAuthView("register")}
        />
      )}
    </ThemeProvider>
  );
}

export default App;
