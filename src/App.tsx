import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AuditProvider } from "./context/AuditContext";
import Login from "./components/Login";
import Navigation from "./components/Navigation";
import Dashboard from "./components/Dashboard";
import ClientsModule from "./components/modules/ClientsModule";
import PetsModule from "./components/modules/PetsModule";
import MedicalHistoryModule from "./components/modules/MedicalHistoryModuleNew";
import AppointmentsModule from "./components/modules/AppointmentsModule";
import UsersModule from "./components/modules/UsersModule";
import AuditModule from "./components/modules/AuditModule";
import UserProfile from "./components/UserProfile";

type ModuleType = "dashboard" | "clients" | "pets" | "medical" | "appointments" | "users" | "audit" | "profile";

function AppContent() {
  const { user } = useAuth();
  const [activeModule, setActiveModule] = useState<ModuleType>("dashboard");

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-white">
      <Navigation setActiveModule={setActiveModule} />
      <main className="container mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-6 lg:py-8 max-w-7xl">
        {activeModule === "dashboard" && <Dashboard setActiveModule={setActiveModule} />}
        {activeModule === "clients" && <ClientsModule />}
        {activeModule === "pets" && <PetsModule />}
        {activeModule === "medical" && <MedicalHistoryModule />}
        {activeModule === "appointments" && <AppointmentsModule />}
        {activeModule === "users" && <UsersModule />}
        {activeModule === "audit" && <AuditModule />}
        {activeModule === "profile" && <UserProfile setActiveModule={setActiveModule} />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuditProvider>
        <AppContent />
      </AuditProvider>
    </AuthProvider>
  );
}