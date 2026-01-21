import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { User, Permission, Doctor, DoctorSchedule } from "../../types";
import { doctors as initialDoctors } from "../../data/mockData";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Switch } from "../ui/switch";
import { Badge } from "../ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../ui/alert-dialog";
import { Shield, UserPlus, Save, X, Edit, Lock, Clock, Trash2, Plus } from "lucide-react";
import { toast } from "sonner@2.0.3";

const allPermissions: { id: Permission; label: string; description: string }[] = [
  { id: "manage_clients", label: "Gestionar Clientes", description: "Crear, editar y eliminar clientes" },
  { id: "manage_pets", label: "Gestionar Mascotas", description: "Crear, editar y eliminar mascotas" },
  { id: "view_medical_history", label: "Ver Historial Clínico", description: "Consultar historiales médicos" },
  { id: "manage_medical_history", label: "Gestionar Historial", description: "Agregar registros médicos" },
  { id: "view_appointments", label: "Ver Turnos", description: "Consultar agenda de turnos" },
  { id: "manage_appointments", label: "Gestionar Turnos", description: "Crear, editar y cancelar turnos" },
  { id: "manage_users", label: "Gestionar Usuarios", description: "Crear y editar usuarios" },
  { id: "manage_permissions", label: "Gestionar Permisos", description: "Asignar permisos a usuarios" }
];

const daysOfWeek = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 0, label: "Domingo" }
];

const timeOptions = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
  "20:00"
];

export default function UsersModule() {
  const { user: currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState<User[]>([
    {
      id: "1",
      username: "admin",
      password: "admin123",
      fullName: "Administrador Principal",
      role: "admin",
      email: "admin@veterinaria.com",
      active: true,
      permissions: allPermissions.map(p => p.id),
      createdAt: new Date()
    },
    {
      id: "2",
      username: "empleado",
      password: "emp123",
      fullName: "Juan Pérez",
      role: "veterinario",
      email: "empleado@veterinaria.com",
      active: true,
      permissions: [
        "manage_clients",
        "manage_pets",
        "view_medical_history",
        "manage_medical_history",
        "view_appointments"
      ],
      createdAt: new Date()
    },
    {
      id: "3",
      username: "empleado2",
      password: "emp456",
      fullName: "María González",
      role: "recepcionista",
      email: "maria@veterinaria.com",
      active: true,
      permissions: [
        "manage_clients",
        "manage_pets",
        "view_appointments",
        "manage_appointments"
      ],
      createdAt: new Date()
    }
  ]);

  // Estados para Usuarios
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    fullName: "",
    role: "recepcionista" as "admin" | "veterinario" | "recepcionista" | "peluquero",
    employeeType: "recepcionista" as "recepcionista" | "veterinario" | "peluquero",
    email: "",
    active: true,
    permissions: [] as Permission[]
  });

  // Estados para Horarios de Atención
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<DoctorSchedule | null>(null);

  const [scheduleFormData, setScheduleFormData] = useState({
    dayOfWeek: 1,
    startTime: "09:00",
    endTime: "17:00",
    active: true
  });

  // Cargar datos al iniciar
  useEffect(() => {
    const savedSchedules = localStorage.getItem("veterinaria_doctor_schedules");
    const savedDoctors = localStorage.getItem("veterinaria_doctors");
    
    setSchedules(savedSchedules ? JSON.parse(savedSchedules) : []);
    setDoctors(savedDoctors ? JSON.parse(savedDoctors) : initialDoctors);
  }, []);

  // Guardar horarios
  useEffect(() => {
    if (schedules.length >= 0) {
      localStorage.setItem("veterinaria_doctor_schedules", JSON.stringify(schedules));
    }
  }, [schedules]);

  // Guardar doctores
  useEffect(() => {
    if (doctors.length > 0) {
      localStorage.setItem("veterinaria_doctors", JSON.stringify(doctors));
    }
  }, [doctors]);

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <Card className="border-orange-200 shadow-md">
          <CardContent className="pt-12 pb-12">
            <div className="text-center text-gray-500">
              <Shield className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h2 className="text-gray-700 mb-2">Acceso Restringido</h2>
              <p>Solo los administradores pueden acceder al módulo de seguridad</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectUser = (user: User) => {
    setSelectedUser(user);
    setIsEditing(true);
    setFormData({
      username: user.username,
      password: user.password,
      fullName: user.fullName,
      role: user.role,
      employeeType: user.employeeType || "recepcionista",
      email: user.email,
      active: user.active,
      permissions: [...user.permissions]
    });
  };

  const handleSave = () => {
    if (!formData.username || !formData.password || !formData.fullName || !formData.email) {
      toast.error("Por favor, complete todos los campos obligatorios");
      return;
    }

    if (isEditing && selectedUser) {
      setUsers(prev =>
        prev.map(u =>
          u.id === selectedUser.id ? { ...u, ...formData, updatedAt: new Date() } : u
        )
      );
      toast.success("Usuario actualizado exitosamente");
    } else {
      const newUser: User = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date()
      };
      setUsers(prev => [...prev, newUser]);
      toast.success("Usuario creado exitosamente");
    }

    handleCancel();
  };

  const handleCancel = () => {
    setFormData({
      username: "",
      password: "",
      fullName: "",
      role: "recepcionista",
      employeeType: "recepcionista",
      email: "",
      active: true,
      permissions: []
    });
    setSelectedUser(null);
    setIsEditing(false);
    setShowPassword(false);
  };

  const togglePermission = (permission: Permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission]
    }));
  };

  const toggleAllPermissions = () => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.length === allPermissions.length
        ? []
        : allPermissions.map(p => p.id)
    }));
  };

  // Funciones para Horarios de Atención
  const currentDoctorSchedules = schedules
    .filter(s => s.doctorId === selectedDoctorId)
    .sort((a, b) => {
      if (a.dayOfWeek === b.dayOfWeek) {
        return a.startTime.localeCompare(b.startTime);
      }
      return a.dayOfWeek - b.dayOfWeek;
    });

  const getDayName = (dayNumber: number): string => {
    const day = daysOfWeek.find(d => d.value === dayNumber);
    return day ? day.label : "";
  };

  const getDoctorName = (doctorId: string): string => {
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor ? doctor.name : "";
  };

  const handleAddSchedule = () => {
    if (!selectedDoctorId) {
      toast.error("Por favor, seleccione un profesional");
      return;
    }

    if (!scheduleFormData.startTime || !scheduleFormData.endTime) {
      toast.error("Por favor, seleccione horarios de inicio y fin");
      return;
    }

    if (scheduleFormData.startTime >= scheduleFormData.endTime) {
      toast.error("La hora de inicio debe ser anterior a la hora de fin");
      return;
    }

    const hasConflict = currentDoctorSchedules.some(schedule => {
      if (schedule.dayOfWeek !== scheduleFormData.dayOfWeek || !schedule.active) return false;
      
      return (
        (scheduleFormData.startTime >= schedule.startTime && scheduleFormData.startTime < schedule.endTime) ||
        (scheduleFormData.endTime > schedule.startTime && scheduleFormData.endTime <= schedule.endTime) ||
        (scheduleFormData.startTime <= schedule.startTime && scheduleFormData.endTime >= schedule.endTime)
      );
    });

    if (hasConflict) {
      toast.error("Ya existe un horario en ese día y rango horario");
      return;
    }

    const newSchedule: DoctorSchedule = {
      id: Date.now().toString(),
      doctorId: selectedDoctorId,
      dayOfWeek: scheduleFormData.dayOfWeek,
      startTime: scheduleFormData.startTime,
      endTime: scheduleFormData.endTime,
      active: scheduleFormData.active
    };

    setSchedules(prev => [...prev, newSchedule]);
    toast.success("Horario agregado exitosamente");

    setScheduleFormData({
      dayOfWeek: 1,
      startTime: "09:00",
      endTime: "17:00",
      active: true
    });
  };

  const handleToggleActive = (scheduleId: string) => {
    setSchedules(prev =>
      prev.map(schedule =>
        schedule.id === scheduleId
          ? { ...schedule, active: !schedule.active }
          : schedule
      )
    );
    toast.success("Estado del horario actualizado");
  };

  const handleDeleteSchedule = () => {
    if (selectedSchedule) {
      setSchedules(prev => prev.filter(s => s.id !== selectedSchedule.id));
      toast.success("Horario eliminado exitosamente");
      setDeleteDialogOpen(false);
      setSelectedSchedule(null);
    }
  };

  const getRoleLabel = (role: User["role"]): string => {
    switch (role) {
      case "admin": return "Administrador";
      case "veterinario": return "Veterinario";
      case "recepcionista": return "Recepcionista";
      case "peluquero": return "Peluquero";
      default: return role;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-orange-800 flex items-center gap-2">
            <Shield className="h-8 w-8" />
            Módulo de Seguridad
          </h1>
          <p className="text-gray-600 mt-1">Gestión de usuarios, permisos y horarios de atención</p>
        </div>
      </div>

      <Tabs defaultValue="users">
        <TabsList className="grid w-full grid-cols-2 bg-orange-50">
          <TabsTrigger value="users">Usuarios y Permisos</TabsTrigger>
          <TabsTrigger value="schedules">Horarios de Atención</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-6">
          <Card className="border-orange-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
              <CardTitle className="flex items-center gap-2 text-orange-800">
                <UserPlus className="h-5 w-5" />
                {isEditing ? "Editar Usuario" : "Nuevo Usuario"}
              </CardTitle>
              <CardDescription>
                Complete los campos para gestionar usuarios del sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="space-y-2">
                  <Label htmlFor="username">
                    Nombre de Usuario <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Ej: jperez"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">
                    Contraseña <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="Contraseña segura"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <Lock className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fullName">
                    Nombre Completo <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                    placeholder="Ej: Juan Pérez"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="usuario@email.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">
                    Rol <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value: "admin" | "veterinario" | "recepcionista" | "peluquero") => {
                      setFormData(prev => ({
                        ...prev,
                        role: value,
                        employeeType: value === "admin" ? "recepcionista" : value,
                        permissions: value === "admin" ? allPermissions.map(p => p.id) : []
                      }));
                    }}
                  >
                    <SelectTrigger id="role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Administrador</SelectItem>
                      <SelectItem value="veterinario">Veterinario</SelectItem>
                      <SelectItem value="recepcionista">Recepcionista</SelectItem>
                      <SelectItem value="peluquero">Peluquero</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Estado</Label>
                  <div className="flex items-center space-x-2 h-10">
                    <Switch
                      checked={formData.active}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, active: checked }))}
                    />
                    <Label className={formData.active ? "text-green-600" : "text-red-600"}>
                      {formData.active ? "Activo" : "Inactivo"}
                    </Label>
                  </div>
                </div>
              </div>

              {formData.role !== "admin" && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <Label>
                      Permisos <span className="text-red-500">*</span>
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={toggleAllPermissions}
                      className="border-orange-300 hover:bg-orange-50"
                    >
                      {formData.permissions.length === allPermissions.length
                        ? "Desmarcar todos"
                        : "Seleccionar todos"}
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
                    {allPermissions.map(permission => (
                      <div
                        key={permission.id}
                        className="flex items-start space-x-3 p-3 bg-white rounded border"
                      >
                        <Switch
                          checked={formData.permissions.includes(permission.id)}
                          onCheckedChange={() => togglePermission(permission.id)}
                        />
                        <div className="flex-1">
                          <Label className="cursor-pointer">
                            {permission.label}
                          </Label>
                          <p className="text-xs text-gray-500">{permission.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <Button
                  onClick={handleSave}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {isEditing ? "Actualizar" : "Crear Usuario"}
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="flex-1 border-orange-300 hover:bg-orange-50"
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
              <CardTitle className="text-orange-800">Lista de Usuarios</CardTitle>
              <CardDescription>Usuarios registrados en el sistema</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-orange-50">
                        <TableHead>Usuario</TableHead>
                        <TableHead>Nombre Completo</TableHead>
                        <TableHead className="hidden md:table-cell">Email</TableHead>
                        <TableHead>Rol</TableHead>
                        <TableHead className="hidden lg:table-cell">Estado</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow
                          key={user.id}
                          className="hover:bg-orange-50/50 transition-colors"
                        >
                          <TableCell>{user.username}</TableCell>
                          <TableCell>{user.fullName}</TableCell>
                          <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                          <TableCell>
                            <Badge className={
                              user.role === "admin"
                                ? "bg-orange-100 text-orange-800"
                                : user.role === "veterinario"
                                ? "bg-blue-100 text-blue-800"
                                : user.role === "peluquero"
                                ? "bg-purple-100 text-purple-800"
                                : "bg-green-100 text-green-800"
                            }>
                              {getRoleLabel(user.role)}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            <Badge className={
                              user.active
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }>
                              {user.active ? "Activo" : "Inactivo"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => selectUser(user)}
                              className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                              disabled={user.id === currentUser?.id && user.role === "admin"}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Editar
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <p className="text-sm text-gray-600 mt-4">
                Total de usuarios: <span className="text-orange-700">{users.length}</span>
              </p>

              <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-800">
                  <strong>Nota:</strong> Los cambios en usuarios y permisos se aplican en la siguiente sesión.
                  Los usuarios deben cerrar sesión y volver a iniciar para ver los cambios reflejados.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedules" className="space-y-6">
          <Card className="border-orange-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
              <CardTitle className="text-orange-800 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Agregar Horario de Atención
              </CardTitle>
              <CardDescription>
                Configure los días y horarios en los que cada profesional atenderá
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <Label>
                    Profesional <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={selectedDoctorId}
                    onValueChange={(value) => setSelectedDoctorId(value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione profesional" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.filter(d => d.available).map(doctor => (
                        <SelectItem key={doctor.id} value={doctor.id}>
                          {doctor.name} - {doctor.specialty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>
                    Día de la Semana <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={scheduleFormData.dayOfWeek.toString()}
                    onValueChange={(value) => setScheduleFormData(prev => ({ ...prev, dayOfWeek: parseInt(value) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {daysOfWeek.map(day => (
                        <SelectItem key={day.value} value={day.value.toString()}>
                          {day.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>
                    Hora de Inicio <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={scheduleFormData.startTime}
                    onValueChange={(value) => setScheduleFormData(prev => ({ ...prev, startTime: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeOptions.map(time => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>
                    Hora de Fin <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={scheduleFormData.endTime}
                    onValueChange={(value) => setScheduleFormData(prev => ({ ...prev, endTime: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeOptions.map(time => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="active"
                    checked={scheduleFormData.active}
                    onCheckedChange={(checked) => setScheduleFormData(prev => ({ ...prev, active: checked }))}
                  />
                  <Label htmlFor="active">Horario activo</Label>
                </div>

                <Button
                  onClick={handleAddSchedule}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Horario
                </Button>
              </div>
            </CardContent>
          </Card>

          {selectedDoctorId && (
            <Card className="border-orange-200 shadow-md">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
                <CardTitle className="text-orange-800">
                  Horarios de {getDoctorName(selectedDoctorId)}
                </CardTitle>
                <CardDescription>
                  {currentDoctorSchedules.length} horario{currentDoctorSchedules.length !== 1 ? "s" : ""} configurado{currentDoctorSchedules.length !== 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {currentDoctorSchedules.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Clock className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <p>No hay horarios configurados para este profesional</p>
                    <p className="text-sm mt-2">Agregue horarios usando el formulario de arriba</p>
                  </div>
                ) : (
                  <div className="border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-orange-50">
                            <TableHead>Día</TableHead>
                            <TableHead>Hora Inicio</TableHead>
                            <TableHead>Hora Fin</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="text-center">Acciones</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {currentDoctorSchedules.map(schedule => (
                            <TableRow key={schedule.id} className="hover:bg-orange-50/50">
                              <TableCell>{getDayName(schedule.dayOfWeek)}</TableCell>
                              <TableCell>{schedule.startTime}</TableCell>
                              <TableCell>{schedule.endTime}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={schedule.active}
                                    onCheckedChange={() => handleToggleActive(schedule.id)}
                                  />
                                  <span className="text-sm">
                                    {schedule.active ? "Activo" : "Inactivo"}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-center">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setSelectedSchedule(schedule);
                                    setDeleteDialogOpen(true);
                                  }}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Está seguro de eliminar este horario?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el horario de atención.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSchedule} className="bg-red-600 hover:bg-red-700">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
