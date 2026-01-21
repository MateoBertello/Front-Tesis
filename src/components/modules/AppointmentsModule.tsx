import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../context/AuthContext";
import { useAudit } from "../../context/AuditContext";
import { Appointment, Client, Pet, AppointmentType, AppointmentStatus, Doctor, DoctorSchedule } from "../../types";
import { initialAppointments, initialClients, initialPets, doctors as initialDoctors } from "../../data/mockData";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Badge } from "../ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../ui/alert-dialog";
import { Calendar as CalendarIcon, Clock, PawPrint, X, Save, AlertTriangle, Bell } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { format, isSameDay, isAfter, differenceInHours } from "date-fns";
import { es } from "date-fns/locale";

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30", "18:00", "18:30"
];

export default function AppointmentsModule() {
  const { user, hasPermission } = useAuth();
  const { addLog } = useAudit();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorSchedules, setDoctorSchedules] = useState<DoctorSchedule[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [dateFromOpen, setDateFromOpen] = useState(false);
  const [dateToOpen, setDateToOpen] = useState(false);

  const [formData, setFormData] = useState({
    type: "clinic" as AppointmentType,
    clientId: "",
    petId: "",
    doctorId: "",
    date: new Date(),
    startTime: "",
    endTime: "",
    dateFrom: undefined as Date | undefined,
    dateTo: undefined as Date | undefined,
    status: "scheduled" as AppointmentStatus,
    reason: "",
    notes: ""
  });

  useEffect(() => {
    try {
      const savedAppointments = localStorage.getItem("veterinaria_appointments");
      const savedClients = localStorage.getItem("veterinaria_clients");
      const savedPets = localStorage.getItem("veterinaria_pets");
      const savedDoctors = localStorage.getItem("veterinaria_doctors");
      const savedSchedules = localStorage.getItem("veterinaria_doctor_schedules");
      
      setAppointments(savedAppointments ? JSON.parse(savedAppointments) : initialAppointments);
      setClients(savedClients ? JSON.parse(savedClients) : initialClients);
      setPets(savedPets ? JSON.parse(savedPets) : initialPets);
      setDoctors(savedDoctors ? JSON.parse(savedDoctors) : initialDoctors);
      setDoctorSchedules(savedSchedules ? JSON.parse(savedSchedules) : []);
    } catch (error) {
      console.error("Error loading appointments data from localStorage:", error);
      setAppointments(initialAppointments);
      setClients(initialClients);
      setPets(initialPets);
      setDoctors(initialDoctors);
      setDoctorSchedules([]);
    }
  }, []);

  useEffect(() => {
    if (appointments.length > 0) {
      localStorage.setItem("veterinaria_appointments", JSON.stringify(appointments));
    }
  }, [appointments]);

  const getClientName = (clientId: string): string => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.fullName : "";
  };

  const getPetName = (petId: string): string => {
    const pet = pets.find(p => p.id === petId);
    return pet ? pet.name : "";
  };

  const getDoctorName = (doctorId?: string): string => {
    if (!doctorId) return "-";
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor ? doctor.name : "Desconocido";
  };

  const getPetsByClient = (clientId: string): Pet[] => {
    return pets.filter(pet => pet.clientId === clientId);
  };

  const getStatusColor = (status: AppointmentStatus): string => {
    switch (status) {
      case "scheduled": return "bg-blue-100 text-blue-800";
      case "confirmed": return "bg-green-100 text-green-800";
      case "completed": return "bg-gray-100 text-gray-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: AppointmentStatus): string => {
    switch (status) {
      case "scheduled": return "Programado";
      case "confirmed": return "Confirmado";
      case "completed": return "Completado";
      case "cancelled": return "Cancelado";
      default: return status;
    }
  };

  const appointmentsForDate = useMemo(() => {
    return appointments
      .filter(apt => {
        // Para servicios normales (clinic, grooming)
        if (apt.type === "clinic" || apt.type === "grooming") {
          const aptDate = new Date(apt.date);
          return isSameDay(aptDate, selectedDate) && apt.status !== "cancelled";
        }
        
        // Para guardería, mostrar si la fecha seleccionada está dentro del rango
        if (apt.type === "daycare" && apt.dateFrom && apt.dateTo) {
          const from = new Date(apt.dateFrom);
          const to = new Date(apt.dateTo);
          from.setHours(0, 0, 0, 0);
          to.setHours(0, 0, 0, 0);
          const selected = new Date(selectedDate);
          selected.setHours(0, 0, 0, 0);
          return selected >= from && selected <= to && apt.status !== "cancelled";
        }
        
        return false;
      })
      .sort((a, b) => {
        if (a.startTime && b.startTime) {
          return a.startTime.localeCompare(b.startTime);
        }
        return 0;
      });
  }, [appointments, selectedDate]);

  const upcomingAppointments = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return appointments
      .filter(apt => {
        const aptDate = new Date(apt.date);
        aptDate.setHours(0, 0, 0, 0);
        return aptDate >= today && apt.status !== "cancelled";
      })
      .sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateA - dateB;
      })
      .slice(0, 10);
  }, [appointments]);

  // Verificar si un turno está en las próximas 24 horas
  const isWithin24Hours = (appointment: Appointment): boolean => {
    const now = new Date();
    const aptDate = new Date(appointment.date);
    
    if (appointment.startTime) {
      const [hours, minutes] = appointment.startTime.split(':').map(Number);
      aptDate.setHours(hours, minutes, 0, 0);
    }
    
    const hoursUntil = differenceInHours(aptDate, now);
    return hoursUntil >= 0 && hoursUntil <= 24;
  };

  // Cambiar estado de un turno
  const handleStatusChange = (appointmentId: string, newStatus: AppointmentStatus) => {
    const appointment = appointments.find(apt => apt.id === appointmentId);
    if (!appointment) return;

    setAppointments(prev =>
      prev.map(apt =>
        apt.id === appointmentId
          ? { ...apt, status: newStatus }
          : apt
      )
    );
    
    toast.success(`Estado actualizado a ${getStatusLabel(newStatus)}`);
    addLog("Actualizar", "Turnos", `Estado de turno cambiado a ${getStatusLabel(newStatus)} para ${getPetName(appointment.petId)}`);
  };

  const isTimeSlotAvailable = (time: string, doctorId: string): boolean => {
    return !appointmentsForDate.some(
      apt => apt.startTime === time && apt.doctorId === doctorId && apt.id !== selectedAppointment?.id
    );
  };

  // Obtener horarios disponibles del doctor para el día seleccionado
  const getAvailableTimeSlotsForDoctor = (doctorId: string, date: Date): string[] => {
    if (!doctorId) return [];
    
    const dayOfWeek = date.getDay(); // 0=Domingo, 1=Lunes, ..., 6=Sábado
    
    // Buscar horarios activos del doctor para ese día
    const doctorSchedulesForDay = doctorSchedules.filter(
      schedule => schedule.doctorId === doctorId && 
                  schedule.dayOfWeek === dayOfWeek && 
                  schedule.active
    );
    
    if (doctorSchedulesForDay.length === 0) {
      // Si no hay horarios configurados, mostrar mensaje
      return [];
    }
    
    // Generar slots de 30 minutos dentro de los rangos horarios del doctor
    const availableSlots: string[] = [];
    
    doctorSchedulesForDay.forEach(schedule => {
      const [startHour, startMin] = schedule.startTime.split(':').map(Number);
      const [endHour, endMin] = schedule.endTime.split(':').map(Number);
      
      let currentHour = startHour;
      let currentMin = startMin;
      
      while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
        const timeSlot = `${currentHour.toString().padStart(2, '0')}:${currentMin.toString().padStart(2, '0')}`;
        availableSlots.push(timeSlot);
        
        // Incrementar 30 minutos
        currentMin += 30;
        if (currentMin >= 60) {
          currentMin = 0;
          currentHour++;
        }
      }
    });
    
    return availableSlots.sort();
  };

  const availableTimeSlots = useMemo(() => {
    return getAvailableTimeSlotsForDoctor(formData.doctorId, formData.date);
  }, [formData.doctorId, formData.date, doctorSchedules]);

  // Validar si existe un turno duplicado
  const checkDuplicateAppointment = (): boolean => {
    // Para clinic y grooming: mismo cliente, mascota, fecha y hora
    if (formData.type === "clinic" || formData.type === "grooming") {
      const duplicate = appointments.find(apt => 
        apt.id !== selectedAppointment?.id &&
        apt.clientId === formData.clientId &&
        apt.petId === formData.petId &&
        isSameDay(new Date(apt.date), formData.date) &&
        apt.startTime === formData.startTime &&
        apt.status !== "cancelled"
      );
      return !!duplicate;
    }

    // Para guardería: mismo cliente, mascota y fechas que se solapen
    if (formData.type === "daycare" && formData.dateFrom && formData.dateTo) {
      const duplicate = appointments.find(apt => {
        if (apt.id === selectedAppointment?.id || 
            apt.type !== "daycare" || 
            apt.status === "cancelled" ||
            apt.clientId !== formData.clientId ||
            apt.petId !== formData.petId ||
            !apt.dateFrom || !apt.dateTo) {
          return false;
        }

        const existingFrom = new Date(apt.dateFrom);
        const existingTo = new Date(apt.dateTo);
        const newFrom = formData.dateFrom;
        const newTo = formData.dateTo;

        // Verificar si hay solapamiento de fechas
        // Hay solapamiento si: newFrom <= existingTo && newTo >= existingFrom
        return (newFrom <= existingTo && newTo >= existingFrom);
      });
      return !!duplicate;
    }

    return false;
  };

  const handleSave = () => {
    if (!formData.clientId || !formData.petId || !formData.reason) {
      toast.error("Por favor, complete todos los campos obligatorios");
      return;
    }

    if (formData.type === "clinic" && (!formData.doctorId || !formData.startTime)) {
      toast.error("Para consultas clínicas, seleccione profesional y horario");
      return;
    }

    if (formData.type === "grooming" && (!formData.doctorId || !formData.startTime)) {
      toast.error("Para peluquería, seleccione profesional y horario");
      return;
    }

    if (formData.type === "daycare" && (!formData.dateFrom || !formData.dateTo)) {
      toast.error("Para guardería, seleccione las fechas desde y hasta");
      return;
    }

    if (formData.type === "daycare" && formData.dateFrom && formData.dateTo) {
      if (isAfter(formData.dateFrom, formData.dateTo)) {
        toast.error("La fecha 'desde' debe ser anterior a la fecha 'hasta'");
        return;
      }
    }

    if (!hasPermission("manage_appointments")) {
      toast.error("No tiene permisos para gestionar turnos");
      return;
    }

    if (checkDuplicateAppointment()) {
      toast.error("Ya existe un turno con los mismos detalles");
      return;
    }

    if (isEditing && selectedAppointment) {
      setAppointments(prev =>
        prev.map(apt =>
          apt.id === selectedAppointment.id
            ? {
                ...apt,
                ...formData,
                endTime: formData.startTime ? 
                  `${parseInt(formData.startTime.split(':')[0])}:${parseInt(formData.startTime.split(':')[1]) + 30}` 
                  : undefined
              }
            : apt
        )
      );
      toast.success("Turno actualizado exitosamente");
      addLog("Actualizar", "Turnos", `Turno actualizado para ${getPetName(formData.petId)}`);
    } else {
      const newAppointment: Appointment = {
        id: Date.now().toString(),
        ...formData,
        endTime: formData.startTime ? 
          `${parseInt(formData.startTime.split(':')[0])}:${parseInt(formData.startTime.split(':')[1]) + 30}` 
          : undefined,
        createdAt: new Date(),
        createdBy: user?.id || "1"
      };
      setAppointments(prev => [...prev, newAppointment]);
      toast.success("Turno agendado exitosamente");
      addLog("Crear", "Turnos", `Turno creado para ${getPetName(formData.petId)} - ${getClientName(formData.clientId)}`);
    }

    handleCancel();
  };

  const handleCancel = () => {
    setFormData({
      type: "clinic",
      clientId: "",
      petId: "",
      doctorId: "",
      date: new Date(),
      startTime: "",
      endTime: "",
      dateFrom: undefined,
      dateTo: undefined,
      status: "scheduled",
      reason: "",
      notes: ""
    });
    setSelectedAppointment(null);
    setIsEditing(false);
  };

  const handleEdit = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setIsEditing(true);
    setFormData({
      type: appointment.type,
      clientId: appointment.clientId,
      petId: appointment.petId,
      doctorId: appointment.doctorId || "",
      date: new Date(appointment.date),
      startTime: appointment.startTime || "",
      endTime: appointment.endTime || "",
      dateFrom: appointment.dateFrom ? new Date(appointment.dateFrom) : undefined,
      dateTo: appointment.dateTo ? new Date(appointment.dateTo) : undefined,
      status: appointment.status,
      reason: appointment.reason || "",
      notes: appointment.notes || ""
    });
  };

  const handleDelete = () => {
    if (selectedAppointment) {
      setAppointments(prev => prev.filter(apt => apt.id !== selectedAppointment.id));
      toast.success("Turno eliminado exitosamente");
      addLog("Eliminar", "Turnos", `Turno ${selectedAppointment.id} eliminado`);
      setDeleteDialogOpen(false);
      handleCancel();
    }
  };

  const handleClientChange = (clientId: string) => {
    setFormData(prev => ({ ...prev, clientId, petId: "" }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-orange-800 flex items-center gap-2">
            <CalendarIcon className="h-8 w-8" />
            Gestión de Turnos
          </h1>
          <p className="text-gray-600 mt-1">Agende y administre turnos de clínica y guardería</p>
        </div>
      </div>

      <Tabs defaultValue="calendar">
        <TabsList className="grid w-full grid-cols-3 bg-orange-50">
          <TabsTrigger value="calendar">Calendario</TabsTrigger>
          <TabsTrigger value="schedule">Agendar Turno</TabsTrigger>
          <TabsTrigger value="list">Próximos Turnos</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="border-orange-200 shadow-md lg:col-span-1">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
                <CardTitle className="text-orange-800">Seleccionar Fecha</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  className="rounded-md border"
                  locale={es}
                />
                <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                  <p className="text-sm text-orange-800 mb-2">Fecha seleccionada:</p>
                  <p className="text-sm">{format(selectedDate, "PPP", { locale: es })}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-orange-200 shadow-md lg:col-span-2">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
                <CardTitle className="text-orange-800">
                  Turnos del {format(selectedDate, "dd/MM/yyyy")}
                </CardTitle>
                <CardDescription>
                  {appointmentsForDate.length} turno{appointmentsForDate.length !== 1 ? "s" : ""} programado{appointmentsForDate.length !== 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {appointmentsForDate.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <CalendarIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <p>No hay turnos programados para esta fecha</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {appointmentsForDate.map(apt => {
                      const client = clients.find(c => c.id === apt.clientId);
                      const pet = pets.find(p => p.id === apt.petId);
                      return (
                        <div
                          key={apt.id}
                          className="p-4 bg-orange-50 rounded-lg border border-orange-200"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-orange-600" />
                              <span className="text-orange-800">
                                {apt.startTime || "Todo el día"}
                              </span>
                              <Badge className={getStatusColor(apt.status)}>
                                {getStatusLabel(apt.status)}
                              </Badge>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm">
                              <strong>Mascota:</strong> {pet?.name} ({pet?.species})
                            </p>
                            <p className="text-sm">
                              <strong>Cliente:</strong> {client?.fullName}
                            </p>
                            {apt.doctorId && (
                              <p className="text-sm">
                                <strong>Profesional:</strong> {getDoctorName(apt.doctorId)}
                              </p>
                            )}
                            <p className="text-sm">
                              <strong>Motivo:</strong> {apt.reason}
                            </p>
                            {apt.type === "daycare" && apt.dateFrom && apt.dateTo && (
                              <p className="text-sm">
                                <strong>Estadía:</strong> {format(new Date(apt.dateFrom), "dd/MM")} - {format(new Date(apt.dateTo), "dd/MM")}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="schedule">
          <Card className="border-orange-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
              <CardTitle className="text-orange-800">
                {isEditing ? "Editar Turno" : "Agendar Nuevo Turno"}
              </CardTitle>
              <CardDescription>
                Complete los campos obligatorios para agendar un turno
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>
                      Tipo de Servicio <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value: AppointmentType) => setFormData(prev => ({ ...prev, type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="clinic">Clínica Veterinaria</SelectItem>
                        <SelectItem value="grooming">Peluquería Canina</SelectItem>
                        <SelectItem value="daycare">Guardería</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Estado <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: AppointmentStatus) => setFormData(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="scheduled">Programado</SelectItem>
                        <SelectItem value="confirmed">Confirmado</SelectItem>
                        <SelectItem value="completed">Completado</SelectItem>
                        <SelectItem value="cancelled">Cancelado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Cliente <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.clientId} onValueChange={handleClientChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione cliente" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map(client => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.fullName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Mascota <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.petId}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, petId: value }))}
                      disabled={!formData.clientId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione mascota" />
                      </SelectTrigger>
                      <SelectContent>
                        {getPetsByClient(formData.clientId).map(pet => (
                          <SelectItem key={pet.id} value={pet.id}>
                            {pet.name} - {pet.species}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {formData.type === "clinic" || formData.type === "grooming" ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>
                        Fecha <span className="text-red-500">*</span>
                      </Label>
                      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {format(formData.date, "PPP", { locale: es })}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={formData.date}
                            onSelect={(date) => {
                              if (date) {
                                setFormData(prev => ({ ...prev, date }));
                                setCalendarOpen(false);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label>
                        Profesional <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={formData.doctorId}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, doctorId: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione profesional" />
                        </SelectTrigger>
                        <SelectContent>
                          {doctors.filter(d => d.available).map(doc => (
                            <SelectItem key={doc.id} value={doc.id}>
                              {doc.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>
                        Horario <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={formData.startTime}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, startTime: value }))}
                        disabled={!formData.doctorId || availableTimeSlots.length === 0}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={
                            !formData.doctorId 
                              ? "Primero seleccione un profesional" 
                              : availableTimeSlots.length === 0
                              ? "Sin horarios configurados"
                              : "Seleccione horario"
                          } />
                        </SelectTrigger>
                        <SelectContent>
                          {availableTimeSlots.length === 0 ? (
                            <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                              El profesional no tiene horarios configurados para este día.
                              <br />
                              Configure horarios en "Horarios de Atención".
                            </div>
                          ) : (
                            availableTimeSlots.map(time => {
                              const available = isTimeSlotAvailable(time, formData.doctorId);
                              return (
                                <SelectItem
                                  key={time}
                                  value={time}
                                  disabled={!available}
                                >
                                  {time} {!available && "(Ocupado)"}
                                </SelectItem>
                              );
                            })
                          )}
                        </SelectContent>
                      </Select>
                      {formData.doctorId && availableTimeSlots.length === 0 && (
                        <p className="text-xs text-orange-600">
                          Este profesional no tiene horarios configurados para {["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][formData.date.getDay()]}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>
                        Fecha Desde <span className="text-red-500">*</span>
                      </Label>
                      <Popover open={dateFromOpen} onOpenChange={setDateFromOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.dateFrom
                              ? format(formData.dateFrom, "PPP", { locale: es })
                              : "Seleccionar fecha"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={formData.dateFrom}
                            onSelect={(date) => {
                              if (date) {
                                setFormData(prev => ({ ...prev, dateFrom: date, date }));
                                setDateFromOpen(false);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label>
                        Fecha Hasta <span className="text-red-500">*</span>
                      </Label>
                      <Popover open={dateToOpen} onOpenChange={setDateToOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.dateTo
                              ? format(formData.dateTo, "PPP", { locale: es })
                              : "Seleccionar fecha"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={formData.dateTo}
                            onSelect={(date) => {
                              if (date) {
                                setFormData(prev => ({ ...prev, dateTo: date }));
                                setDateToOpen(false);
                              }
                            }}
                            disabled={(date) => {
                              const minDate = formData.dateFrom || new Date();
                              return date < minDate;
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>
                    Motivo de la Consulta <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={formData.reason}
                    onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="Ej: Control anual, vacunación..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Notas Adicionales (opcional)</Label>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Información adicional sobre el turno..."
                    rows={3}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleSave}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                    disabled={!hasPermission("manage_appointments")}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {isEditing ? "Actualizar" : "Agendar"}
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
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="list">
          <Card className="border-orange-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
              <CardTitle className="text-orange-800 flex items-center gap-2">
                <Bell className="h-6 w-6" />
                Próximos Turnos
              </CardTitle>
              <CardDescription>
                Lista de turnos programados y confirmados - Se destacan turnos en las próximas 24 horas
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {upcomingAppointments.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CalendarIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p>No hay turnos próximos programados</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingAppointments.map(apt => {
                    const client = clients.find(c => c.id === apt.clientId);
                    const pet = pets.find(p => p.id === apt.petId);
                    const isUrgent = isWithin24Hours(apt);
                    
                    return (
                      <Card 
                        key={apt.id} 
                        className={`border-2 ${
                          isUrgent 
                            ? 'border-orange-400 bg-orange-50/50' 
                            : 'border-gray-200'
                        }`}
                      >
                        <CardContent className="p-4">
                          {isUrgent && (
                            <div className="flex items-center gap-2 mb-3 text-orange-700">
                              <AlertTriangle className="h-4 w-4" />
                              <span className="text-sm">Turno en las próximas 24 horas</span>
                            </div>
                          )}
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
                            <div>
                              <p className="text-xs text-gray-500">Fecha y Hora</p>
                              <p className="flex items-center gap-2">
                                <CalendarIcon className="h-4 w-4 text-orange-600" />
                                <span>{format(new Date(apt.date), "dd/MM/yyyy")}</span>
                                {apt.startTime && (
                                  <>
                                    <Clock className="h-4 w-4 text-orange-600 ml-2" />
                                    <span>{apt.startTime}</span>
                                  </>
                                )}
                              </p>
                            </div>
                            
                            <div>
                              <p className="text-xs text-gray-500">Tipo de Servicio</p>
                              <Badge className={`${
                                apt.type === "clinic" 
                                  ? "bg-blue-100 text-blue-800" 
                                  : apt.type === "grooming"
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-green-100 text-green-800"
                              }`}>
                                {apt.type === "clinic" ? "Clínica" : apt.type === "grooming" ? "Peluquería" : "Guardería"}
                              </Badge>
                            </div>
                            
                            <div>
                              <p className="text-xs text-gray-500">Estado</p>
                              {hasPermission("manage_appointments") ? (
                                <Select 
                                  value={apt.status}
                                  onValueChange={(value: AppointmentStatus) => handleStatusChange(apt.id, value)}
                                >
                                  <SelectTrigger className="w-full h-8">
                                    <Badge className={getStatusColor(apt.status)}>
                                      {getStatusLabel(apt.status)}
                                    </Badge>
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="scheduled">Programado</SelectItem>
                                    <SelectItem value="confirmed">Confirmado</SelectItem>
                                    <SelectItem value="completed">Completado</SelectItem>
                                    <SelectItem value="cancelled">Cancelado</SelectItem>
                                  </SelectContent>
                                </Select>
                              ) : (
                                <Badge className={getStatusColor(apt.status)}>
                                  {getStatusLabel(apt.status)}
                                </Badge>
                              )}
                            </div>
                            
                            <div>
                              <p className="text-xs text-gray-500">Mascota</p>
                              <p className="flex items-center gap-1">
                                <PawPrint className="h-4 w-4 text-orange-600" />
                                <span>{pet?.name} ({pet?.species})</span>
                              </p>
                            </div>
                            
                            <div>
                              <p className="text-xs text-gray-500">Cliente</p>
                              <p>{client?.fullName || "-"}</p>
                            </div>
                            
                            <div>
                              <p className="text-xs text-gray-500">Profesional</p>
                              <p>{getDoctorName(apt.doctorId)}</p>
                            </div>
                          </div>
                          
                          <div className="mb-3">
                            <p className="text-xs text-gray-500">Motivo</p>
                            <p className="text-sm">{apt.reason}</p>
                          </div>
                          
                          {apt.type === "daycare" && apt.dateFrom && apt.dateTo && (
                            <div className="mb-3">
                              <p className="text-xs text-gray-500">Período de Estadía</p>
                              <p className="text-sm">
                                {format(new Date(apt.dateFrom), "dd/MM/yyyy")} - {format(new Date(apt.dateTo), "dd/MM/yyyy")}
                              </p>
                            </div>
                          )}
                          
                          {apt.notes && (
                            <div className="mb-3">
                              <p className="text-xs text-gray-500">Notas</p>
                              <p className="text-sm text-gray-600">{apt.notes}</p>
                            </div>
                          )}
                          
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Está seguro de eliminar este turno?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el turno del sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}