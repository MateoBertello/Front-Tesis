// User and Auth Types
export type UserRole = "admin" | "veterinario" | "recepcionista" | "peluquero";

export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: UserRole;
  employeeType?: "recepcionista" | "veterinario" | "peluquero"; // Para roles específicos de empleado
  email: string;
  phone?: string;
  active: boolean;
  permissions: Permission[];
  createdAt: Date;
  updatedAt?: Date;
}

export type Permission = 
  | "manage_clients"
  | "manage_pets"
  | "view_medical_history"
  | "manage_medical_history"
  | "manage_appointments"
  | "view_appointments"
  | "manage_users"
  | "manage_permissions";

// Client Types
export interface Client {
  id: string;
  fullName: string;
  dniCuit: string;
  phone: string;
  address: string;
  email?: string;
  observations?: string;
  createdAt: Date;
  createdBy: string;
  updatedAt?: Date;
  updatedBy?: string;
}

// Pet Types
export interface Pet {
  id: string;
  name: string;
  species: string;
  sex: string;
  clientId: string;
  race?: string;
  birthDate?: Date;
  size?: string;
  weight?: string;
  colorObservations?: string;
  imageUrl?: string;
  createdAt: Date;
  createdBy: string;
  updatedAt?: Date;
  updatedBy?: string;
}

// Medical History Types
export interface MedicalRecord {
  id: string;
  petId: string;
  date: Date;
  eventType: string;
  description: string;
  professionalId: string;
  attachments?: MedicalAttachment[];
  createdAt: Date;
  createdBy: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface MedicalAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileData: string; // base64
  uploadedAt: Date;
  uploadedBy: string;
}

// Appointment Types
export type AppointmentType = "clinic" | "daycare" | "grooming";
export type AppointmentStatus = "scheduled" | "confirmed" | "completed" | "cancelled";

export interface Appointment {
  id: string;
  type: AppointmentType;
  clientId: string;
  petId: string;
  doctorId?: string;
  date: Date;
  startTime?: string;
  endTime?: string;
  dateFrom?: Date;
  dateTo?: Date;
  status: AppointmentStatus;
  reason?: string;
  notes?: string;
  createdAt: Date;
  createdBy: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty?: string;
  available: boolean;
  schedule?: DoctorSchedule[];
}

export interface DoctorSchedule {
  id: string;
  doctorId: string;
  dayOfWeek: number; // 0=Domingo, 1=Lunes, ..., 6=Sábado
  startTime: string;
  endTime: string;
  active: boolean;
}

export interface DashboardPreferences {
  showTotalClients: boolean;
  showTotalPets: boolean;
  showTodayAppointments: boolean;
  showUpcomingAppointments: boolean;
  showTodayDetails: boolean;
  showRecentActivity: boolean;
  showQuickActions: boolean;
}

// Audit Log
export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  module: string;
  details: string;
  timestamp: Date;
  ipAddress?: string;
}