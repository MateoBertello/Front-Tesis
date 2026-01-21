import { useState, ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";
import { Dog, Lock, User, AlertCircle, Shield, Stethoscope, UserCheck } from "lucide-react";

interface LoginProps {
  children: ReactNode;
}

export default function Login({ children }: LoginProps) {
  const { user, login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Por favor, complete todos los campos");
      return;
    }

    const success = login(username, password);
    if (!success) {
      setError("Credenciales inválidas. Por favor, intente nuevamente.");
    }
  };

  // Si el usuario está autenticado, mostrar los children (la aplicación)
  if (user) {
    return <>{children}</>;
  }

  // Si no está autenticado, mostrar el formulario de login
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg mb-4">
            <Dog className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-orange-800 mb-2">Sistema Veterinaria Leo</h1>
          <p className="text-gray-600">Gestión Profesional de Atención Veterinaria</p>
        </div>

        {/* Login Card */}
        <Card className="border-orange-200 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
            <CardTitle className="text-orange-800 text-center">Iniciar Sesión</CardTitle>
            <CardDescription className="text-center">
              Ingrese sus credenciales para acceder al sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="username">Usuario</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ingrese su usuario"
                    className="pl-10"
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingrese su contraseña"
                    className="pl-10"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
              >
                Ingresar
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
              <p className="text-sm text-orange-800 mb-3">
                <strong>Credenciales de Acceso por Rol:</strong>
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-2 p-2 bg-white rounded">
                  <Shield className="h-4 w-4 text-orange-600 mt-0.5" />
                  <div className="text-xs text-gray-700">
                    <p className="font-semibold">Administrador (Acceso Total)</p>
                    <p className="text-gray-600">Usuario: admin / Contraseña: admin123</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-2 bg-white rounded">
                  <Stethoscope className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div className="text-xs text-gray-700">
                    <p className="font-semibold">Veterinario (Clínico)</p>
                    <p className="text-gray-600">Usuario: veterinario / Contraseña: vet123</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-2 bg-white rounded">
                  <UserCheck className="h-4 w-4 text-green-600 mt-0.5" />
                  <div className="text-xs text-gray-700">
                    <p className="font-semibold">Recepcionista (Gestión)</p>
                    <p className="text-gray-600">Usuario: recepcionista / Contraseña: rec123</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sistema de Permisos */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-800">
                <strong>Sistema de Auditoría Activo:</strong> Todas las acciones quedan registradas con usuario, fecha y hora para garantizar la trazabilidad completa.
              </p>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-600 mt-6">
          © 2025 Veterinaria Leo - Todos los derechos reservados
        </p>
      </div>
    </div>
  );
}