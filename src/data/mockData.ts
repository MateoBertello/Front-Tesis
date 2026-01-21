import { Client, Pet, MedicalRecord, Appointment, Doctor } from "../types";

export const initialClients: Client[] = [
  {
    id: "1",
    fullName: "María García López",
    dniCuit: "20-12345678-9",
    phone: "+54 11 4567-8900",
    address: "Av. Libertador 1234, CABA",
    email: "maria.garcia@email.com",
    observations: "Cliente preferencial desde 2020",
    createdAt: new Date(2020, 5, 15),
    createdBy: "1"
  },
  {
    id: "2",
    fullName: "Juan Pérez Rodríguez",
    dniCuit: "20-98765432-1",
    phone: "+54 11 9876-5432",
    address: "Calle Falsa 456, CABA",
    email: "juan.perez@email.com",
    observations: "",
    createdAt: new Date(2021, 2, 10),
    createdBy: "1"
  },
  {
    id: "3",
    fullName: "Ana Martínez Silva",
    dniCuit: "27-23456789-3",
    phone: "15-6789-0123",
    address: "San Martín 789, Buenos Aires",
    email: "ana.martinez@email.com",
    observations: "Prefiere contacto por WhatsApp",
    createdAt: new Date(2021, 8, 5),
    createdBy: "2"
  },
  {
    id: "4",
    fullName: "Carlos Fernández Torres",
    dniCuit: "20-34567890-2",
    phone: "+54 11 3456-7890",
    address: "Av. Corrientes 2345, CABA",
    email: "carlos.fernandez@email.com",
    observations: "Tiene 3 mascotas",
    createdAt: new Date(2022, 1, 20),
    createdBy: "1"
  },
  {
    id: "5",
    fullName: "Laura Sánchez Romero",
    dniCuit: "27-45678901-4",
    phone: "+54 11 4567-8901",
    address: "Calle Uruguay 567, CABA",
    email: "laura.sanchez@email.com",
    observations: "Veterinaria de profesión",
    createdAt: new Date(2022, 4, 10),
    createdBy: "2"
  },
  {
    id: "6",
    fullName: "Roberto González Díaz",
    dniCuit: "20-56789012-5",
    phone: "+54 11 5678-9012",
    address: "Av. Santa Fe 890, CABA",
    email: "roberto.gonzalez@email.com",
    createdAt: new Date(2022, 7, 15),
    createdBy: "1"
  },
  {
    id: "7",
    fullName: "Patricia Ruiz Morales",
    dniCuit: "27-67890123-6",
    phone: "+54 11 6789-0123",
    address: "Calle Belgrano 1234, CABA",
    email: "patricia.ruiz@email.com",
    observations: "Cliente VIP",
    createdAt: new Date(2023, 0, 5),
    createdBy: "2"
  },
  {
    id: "8",
    fullName: "Diego Ramírez Castro",
    dniCuit: "20-78901234-7",
    phone: "+54 11 7890-1234",
    address: "Av. Callao 456, CABA",
    email: "diego.ramirez@email.com",
    createdAt: new Date(2023, 3, 12),
    createdBy: "1"
  }
];

export const initialPets: Pet[] = [
  {
    id: "1",
    name: "Max",
    species: "Perro",
    sex: "Macho",
    clientId: "1",
    race: "Labrador",
    birthDate: new Date(2020, 5, 15),
    size: "Grande",
    weight: "30kg",
    colorObservations: "Color dorado, muy activo y juguetón",
    createdAt: new Date(2020, 6, 1),
    createdBy: "1"
  },
  {
    id: "2",
    name: "Luna",
    species: "Gato",
    sex: "Hembra",
    clientId: "2",
    race: "Siamés",
    birthDate: new Date(2021, 2, 10),
    size: "Mediano",
    weight: "4kg",
    colorObservations: "Pelaje blanco con manchas marrones",
    createdAt: new Date(2021, 3, 15),
    createdBy: "1"
  },
  {
    id: "3",
    name: "Rocky",
    species: "Perro",
    sex: "Macho",
    clientId: "1",
    race: "Pastor Alemán",
    birthDate: new Date(2019, 0, 20),
    size: "Grande",
    weight: "35kg",
    colorObservations: "Color negro y café, muy protector",
    createdAt: new Date(2019, 2, 10),
    createdBy: "1"
  },
  {
    id: "4",
    name: "Mimi",
    species: "Gato",
    sex: "Hembra",
    clientId: "3",
    race: "Persa",
    birthDate: new Date(2022, 5, 10),
    size: "Pequeño",
    weight: "3kg",
    colorObservations: "Pelaje gris, ojos verdes",
    createdAt: new Date(2022, 6, 1),
    createdBy: "2"
  },
  {
    id: "5",
    name: "Toby",
    species: "Perro",
    sex: "Macho",
    clientId: "4",
    race: "Golden Retriever",
    birthDate: new Date(2021, 3, 5),
    size: "Grande",
    weight: "32kg",
    colorObservations: "Dorado claro, muy sociable",
    createdAt: new Date(2021, 4, 1),
    createdBy: "1"
  },
  {
    id: "6",
    name: "Bella",
    species: "Perro",
    sex: "Hembra",
    clientId: "4",
    race: "Cocker Spaniel",
    birthDate: new Date(2022, 1, 14),
    size: "Mediano",
    weight: "12kg",
    colorObservations: "Marrón con manchas blancas",
    createdAt: new Date(2022, 2, 10),
    createdBy: "2"
  },
  {
    id: "7",
    name: "Zeus",
    species: "Perro",
    sex: "Macho",
    clientId: "4",
    race: "Doberman",
    birthDate: new Date(2020, 8, 20),
    size: "Grande",
    weight: "40kg",
    colorObservations: "Negro y café, muy disciplinado",
    createdAt: new Date(2020, 9, 15),
    createdBy: "1"
  },
  {
    id: "8",
    name: "Coco",
    species: "Gato",
    sex: "Hembra",
    clientId: "5",
    race: "Angora",
    birthDate: new Date(2021, 6, 8),
    size: "Mediano",
    weight: "4.5kg",
    colorObservations: "Blanco puro, muy cariñosa",
    createdAt: new Date(2021, 7, 1),
    createdBy: "2"
  },
  {
    id: "9",
    name: "Simba",
    species: "Gato",
    sex: "Macho",
    clientId: "6",
    race: "Maine Coon",
    birthDate: new Date(2020, 11, 3),
    size: "Grande",
    weight: "7kg",
    colorObservations: "Atigrado, pelaje largo",
    createdAt: new Date(2021, 0, 10),
    createdBy: "1"
  },
  {
    id: "10",
    name: "Nina",
    species: "Perro",
    sex: "Hembra",
    clientId: "7",
    race: "Caniche",
    birthDate: new Date(2022, 4, 12),
    size: "Pequeño",
    weight: "6kg",
    colorObservations: "Blanco, rizado",
    createdAt: new Date(2022, 5, 5),
    createdBy: "2"
  },
  {
    id: "11",
    name: "Bruno",
    species: "Perro",
    sex: "Macho",
    clientId: "8",
    race: "Bulldog Francés",
    birthDate: new Date(2021, 9, 18),
    size: "Mediano",
    weight: "13kg",
    colorObservations: "Atigrado, orejas grandes",
    createdAt: new Date(2021, 10, 1),
    createdBy: "1"
  }
];

export const initialMedicalRecords: MedicalRecord[] = [
  {
    id: "1",
    petId: "1",
    date: new Date(2024, 10, 5),
    eventType: "Consulta médica",
    description: "Control general de rutina. Mascota en buen estado de salud. Peso: 30kg. Temperatura: 38.5°C. Se recomienda continuar con alimentación balanceada y ejercicio diario.",
    professionalId: "doc1",
    createdAt: new Date(2024, 10, 5),
    createdBy: "1"
  },
  {
    id: "2",
    petId: "1",
    date: new Date(2024, 9, 15),
    eventType: "Vacuna",
    description: "Aplicación de vacuna antirrábica anual. Próxima dosis en 12 meses (Octubre 2025). No presentó reacciones adversas.",
    professionalId: "doc1",
    createdAt: new Date(2024, 9, 15),
    createdBy: "1"
  },
  {
    id: "3",
    petId: "2",
    date: new Date(2024, 10, 1),
    eventType: "Consulta médica",
    description: "Consulta por vómitos ocasionales. Se realizaron análisis de sangre. Resultado: gastritis leve. Tratamiento con protector gástrico por 10 días.",
    professionalId: "doc2",
    createdAt: new Date(2024, 10, 1),
    createdBy: "2"
  },
  {
    id: "4",
    petId: "3",
    date: new Date(2024, 9, 10),
    eventType: "Desparasitación",
    description: "Desparasitación interna y externa. Aplicación de pipeta antipulgas. Próxima desparasitación en 3 meses.",
    professionalId: "doc1",
    createdAt: new Date(2024, 9, 10),
    createdBy: "1"
  },
  {
    id: "5",
    petId: "5",
    date: new Date(2024, 10, 8),
    eventType: "Vacuna",
    description: "Aplicación de vacuna quíntuple. No presentó reacciones. Próxima dosis en 1 año.",
    professionalId: "doc1",
    createdAt: new Date(2024, 10, 8),
    createdBy: "1"
  }
];

export const doctors: Doctor[] = [
  {
    id: "doc1",
    name: "Dra. María Fernández",
    specialty: "Medicina General",
    available: true
  },
  {
    id: "doc2",
    name: "Dr. Carlos Rodríguez",
    specialty: "Cirugía",
    available: true
  },
  {
    id: "doc3",
    name: "Dra. Ana Martínez",
    specialty: "Dermatología",
    available: true
  },
  {
    id: "doc4",
    name: "Juan García",
    specialty: "Peluquería",
    available: true
  },
  {
    id: "doc5",
    name: "Dr. Roberto Silva",
    specialty: "Cardiología",
    available: true
  },
  {
    id: "doc6",
    name: "Dra. Patricia López",
    specialty: "Oftalmología",
    available: true
  },
  {
    id: "doc7",
    name: "Dr. Diego Ramírez",
    specialty: "Traumatología",
    available: true
  },
  {
    id: "doc8",
    name: "Dra. Laura Sánchez",
    specialty: "Nutrición",
    available: true
  }
];

export const initialAppointments: Appointment[] = [
  {
    id: "1",
    type: "clinic",
    clientId: "1",
    petId: "1",
    doctorId: "doc1",
    date: new Date(2024, 10, 13),
    startTime: "10:00",
    endTime: "10:30",
    status: "scheduled",
    reason: "Control general",
    createdAt: new Date(2024, 10, 5),
    createdBy: "1"
  },
  {
    id: "2",
    type: "clinic",
    clientId: "2",
    petId: "2",
    doctorId: "doc2",
    date: new Date(2024, 10, 14),
    startTime: "15:00",
    endTime: "15:30",
    status: "confirmed",
    reason: "Vacunación",
    notes: "Segunda dosis",
    createdAt: new Date(2024, 10, 6),
    createdBy: "2"
  },
  {
    id: "3",
    type: "daycare",
    clientId: "3",
    petId: "4",
    dateFrom: new Date(2024, 10, 15),
    dateTo: new Date(2024, 10, 20),
    date: new Date(2024, 10, 15),
    status: "scheduled",
    reason: "Guardería - Viaje del dueño",
    notes: "Alimentación especial incluida",
    createdAt: new Date(2024, 10, 8),
    createdBy: "1"
  },
  {
    id: "4",
    type: "clinic",
    clientId: "1",
    petId: "3",
    doctorId: "doc3",
    date: new Date(2024, 10, 16),
    startTime: "11:00",
    endTime: "11:30",
    status: "scheduled",
    reason: "Consulta dermatológica",
    notes: "Irritación en la piel",
    createdAt: new Date(2024, 10, 7),
    createdBy: "2"
  },
  {
    id: "5",
    type: "clinic",
    clientId: "4",
    petId: "5",
    doctorId: "doc1",
    date: new Date(2024, 10, 17),
    startTime: "09:00",
    endTime: "09:30",
    status: "scheduled",
    reason: "Vacuna anual",
    createdAt: new Date(2024, 10, 8),
    createdBy: "1"
  },
  {
    id: "6",
    type: "daycare",
    clientId: "5",
    petId: "8",
    dateFrom: new Date(2024, 10, 18),
    dateTo: new Date(2024, 10, 22),
    date: new Date(2024, 10, 18),
    status: "scheduled",
    reason: "Guardería - Vacaciones",
    createdAt: new Date(2024, 10, 10),
    createdBy: "1"
  }
];
