import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../context/AuthContext";
import { useAudit } from "../../context/AuditContext";
import { MedicalRecord, Client, Pet, MedicalAttachment } from "../../types";
import { initialMedicalRecords, initialClients, initialPets, doctors } from "../../data/mockData";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { FileText, Eye, Download, Calendar as CalendarIcon, Plus, Upload, X, File, Image as ImageIcon, FileType } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function MedicalHistoryModule() {
  const { user, hasPermission } = useAuth();
  const { addLog } = useAudit();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [selectedPetId, setSelectedPetId] = useState("");
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<MedicalAttachment[]>([]);

  const [addForm, setAddForm] = useState({
    date: new Date(),
    eventType: "",
    professionalId: "",
    description: ""
  });

  useEffect(() => {
    const savedRecords = localStorage.getItem("veterinaria_medical_records");
    const savedClients = localStorage.getItem("veterinaria_clients");
    const savedPets = localStorage.getItem("veterinaria_pets");
    
    setRecords(savedRecords ? JSON.parse(savedRecords) : initialMedicalRecords);
    setClients(savedClients ? JSON.parse(savedClients) : initialClients);
    setPets(savedPets ? JSON.parse(savedPets) : initialPets);
  }, []);

  useEffect(() => {
    if (records.length > 0) {
      localStorage.setItem("veterinaria_medical_records", JSON.stringify(records));
    }
  }, [records]);

  const getClientName = (clientId: string): string => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.fullName : "";
  };

  const getPetName = (petId: string): string => {
    const pet = pets.find(p => p.id === petId);
    return pet ? pet.name : "";
  };

  const getPetSpecies = (petId: string): string => {
    const pet = pets.find(p => p.id === petId);
    return pet ? pet.species : "";
  };

  const getDoctorName = (doctorId: string): string => {
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor ? doctor.name : "Desconocido";
  };

  const getPetsByClient = (clientId: string): Pet[] => {
    return pets.filter(pet => pet.clientId === clientId);
  };

  const petHistory = useMemo(() => {
    if (!selectedPetId) return [];
    return records
      .filter(record => record.petId === selectedPetId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records, selectedPetId]);

  const viewDetail = (record: MedicalRecord) => {
    setSelectedRecord(record);
    setDetailDialogOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: MedicalAttachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Validar tipo de archivo
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        toast.error(`Tipo de archivo no permitido: ${file.name}`);
        continue;
      }

      // Validar tamaño (máximo 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`Archivo muy grande: ${file.name} (máximo 10MB)`);
        continue;
      }

      // Convertir a base64
      const reader = new FileReader();
      reader.onload = (event) => {
        const attachment: MedicalAttachment = {
          id: Date.now().toString() + i,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          fileData: event.target?.result as string,
          uploadedAt: new Date(),
          uploadedBy: user?.id || "1"
        };
        newAttachments.push(attachment);
        
        if (newAttachments.length === files.length) {
          setUploadedFiles(prev => [...prev, ...newAttachments]);
          toast.success(`${files.length} archivo(s) cargado(s) exitosamente`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    toast.info("Archivo eliminado");
  };

  const downloadFile = (attachment: MedicalAttachment) => {
    const link = document.createElement('a');
    link.href = attachment.fileData;
    link.download = attachment.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Archivo descargado");
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return <ImageIcon className="h-4 w-4 text-blue-600" />;
    if (fileType === 'application/pdf') return <FileType className="h-4 w-4 text-red-600" />;
    return <File className="h-4 w-4 text-gray-600" />;
  };

  const handleRegister = () => {
    if (!selectedClientId || !selectedPetId || !addForm.eventType || !addForm.professionalId || !addForm.description.trim()) {
      toast.error("Por favor, complete todos los campos obligatorios");
      return;
    }

    if (!hasPermission("manage_medical_history")) {
      toast.error("No tiene permisos para agregar registros médicos");
      return;
    }

    const newRecord: MedicalRecord = {
      id: Date.now().toString(),
      petId: selectedPetId,
      date: addForm.date,
      eventType: addForm.eventType,
      description: addForm.description,
      professionalId: addForm.professionalId,
      attachments: uploadedFiles.length > 0 ? uploadedFiles : undefined,
      createdAt: new Date(),
      createdBy: user?.id || "1"
    };

    setRecords(prev => [...prev, newRecord]);
    addLog("Crear", "Historial Clínico", `Registro médico agregado para ${getPetName(selectedPetId)}`);
    toast.success("Registro agregado al historial clínico");

    // Reset form
    setAddForm({
      date: new Date(),
      eventType: "",
      professionalId: "",
      description: ""
    });
    setUploadedFiles([]);
  };

  const handleExport = () => {
    if (petHistory.length === 0) {
      toast.error("No hay historial para exportar");
      return;
    }

    const csvContent = [
      ["Fecha", "Tipo de Evento", "Profesional", "Descripción", "Archivos"],
      ...petHistory.map(record => [
        format(new Date(record.date), "dd/MM/yyyy"),
        record.eventType,
        getDoctorName(record.professionalId),
        record.description.replace(/\n/g, " "),
        record.attachments?.length || 0
      ])
    ]
      .map(row => row.map(cell => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `historial_${getPetName(selectedPetId)}_${format(new Date(), "ddMMyyyy")}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addLog("Exportar", "Historial Clínico", `Historial de ${getPetName(selectedPetId)} exportado`);
    toast.success("Historial exportado exitosamente");
  };

  const handleClientSelect = (clientId: string) => {
    setSelectedClientId(clientId);
    setSelectedPetId("");
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-orange-800 flex items-center gap-2 text-2xl md:text-3xl">
            <FileText className="h-6 w-6 md:h-8 md:w-8" />
            Historial Clínico
          </h1>
          <p className="text-gray-600 mt-1 text-sm md:text-base">
            Registro de diagnósticos, tratamientos y resultados de laboratorio
          </p>
        </div>
      </div>

      <Card className="border-orange-200 shadow-md">
        <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
          <CardTitle className="text-orange-800">Datos del Paciente</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Cliente</Label>
              <Select value={selectedClientId} onValueChange={handleClientSelect}>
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
              <Label>Mascota</Label>
              <Select
                value={selectedPetId}
                onValueChange={setSelectedPetId}
                disabled={!selectedClientId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione mascota" />
                </SelectTrigger>
                <SelectContent>
                  {getPetsByClient(selectedClientId).map(pet => (
                    <SelectItem key={pet.id} value={pet.id}>
                      {pet.name} - {pet.species}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Información</Label>
              <div className="h-10 flex items-center px-3 border rounded-md bg-orange-50 border-orange-200">
                {selectedPetId ? (
                  <span className="text-sm">
                    <span>{getPetName(selectedPetId)}</span>
                    {" - "}
                    <span className="text-gray-600">{getPetSpecies(selectedPetId)}</span>
                  </span>
                ) : (
                  <span className="text-sm text-gray-400">Seleccione una mascota</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="consult">
        <TabsList className="grid w-full grid-cols-2 bg-orange-50">
          <TabsTrigger value="consult">Consultar Historial</TabsTrigger>
          <TabsTrigger value="add" disabled={!hasPermission("manage_medical_history")}>
            Agregar Registro
          </TabsTrigger>
        </TabsList>

        <TabsContent value="consult">
          <Card className="border-orange-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="text-orange-800">Historial Clínico</CardTitle>
                  <CardDescription>
                    {selectedPetId 
                      ? `Historial de ${getPetName(selectedPetId)}`
                      : "Visualice el historial completo de la mascota seleccionada"}
                  </CardDescription>
                </div>
                <Button
                  onClick={handleExport}
                  disabled={!selectedPetId || petHistory.length === 0}
                  variant="outline"
                  className="border-orange-300 hover:bg-orange-50"
                  size="sm"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {!selectedPetId ? (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p>Seleccione un cliente y una mascota para ver su historial</p>
                </div>
              ) : petHistory.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p>No hay registros en el historial clínico</p>
                </div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-orange-50">
                          <TableHead>Fecha</TableHead>
                          <TableHead>Tipo de Evento</TableHead>
                          <TableHead className="hidden md:table-cell">Descripción</TableHead>
                          <TableHead className="hidden lg:table-cell">Archivos</TableHead>
                          <TableHead className="text-center">Detalle</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {petHistory.map(record => (
                          <TableRow key={record.id} className="hover:bg-orange-50/50">
                            <TableCell className="text-sm">
                              {format(new Date(record.date), "dd/MM/yyyy")}
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800">
                                {record.eventType}
                              </span>
                            </TableCell>
                            <TableCell className="hidden md:table-cell max-w-xs truncate text-sm">
                              {record.description}
                            </TableCell>
                            <TableCell className="hidden lg:table-cell text-sm">
                              {record.attachments && record.attachments.length > 0 ? (
                                <span className="text-blue-600">
                                  {record.attachments.length} archivo(s)
                                </span>
                              ) : (
                                <span className="text-gray-400">Sin archivos</span>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => viewDetail(record)}
                                className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {petHistory.length > 0 && (
                <p className="text-sm text-gray-600 mt-4">
                  Total de registros: <span className="text-orange-700">{petHistory.length}</span>
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="add">
          <Card className="border-orange-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
              <CardTitle className="text-orange-800">Agregar Nuevo Registro</CardTitle>
              <CardDescription>
                Complete todos los campos para registrar un nuevo evento clínico
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {!selectedPetId ? (
                <div className="text-center py-12 text-gray-500">
                  <Plus className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p>Seleccione un cliente y una mascota para agregar un registro</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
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
                            {format(addForm.date, "PPP", { locale: es })}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={addForm.date}
                            onSelect={(date) => {
                              if (date) {
                                setAddForm(prev => ({ ...prev, date }));
                                setCalendarOpen(false);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="eventType">
                        Tipo de Evento Clínico <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={addForm.eventType}
                        onValueChange={(value) => setAddForm(prev => ({ ...prev, eventType: value }))}
                      >
                        <SelectTrigger id="eventType">
                          <SelectValue placeholder="Seleccione tipo de evento" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Consulta médica">Consulta médica</SelectItem>
                          <SelectItem value="Vacuna">Vacuna</SelectItem>
                          <SelectItem value="Cirugía">Cirugía</SelectItem>
                          <SelectItem value="Análisis clínico">Análisis clínico</SelectItem>
                          <SelectItem value="Radiografía">Radiografía</SelectItem>
                          <SelectItem value="Tomografía">Tomografía</SelectItem>
                          <SelectItem value="Ecografía">Ecografía</SelectItem>
                          <SelectItem value="Desparasitación">Desparasitación</SelectItem>
                          <SelectItem value="Peluquería">Peluquería</SelectItem>
                          <SelectItem value="Control">Control</SelectItem>
                          <SelectItem value="Emergencia">Emergencia</SelectItem>
                          <SelectItem value="Otro">Otro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="professional">
                        Profesional Responsable <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={addForm.professionalId}
                        onValueChange={(value) => setAddForm(prev => ({ ...prev, professionalId: value }))}
                      >
                        <SelectTrigger id="professional">
                          <SelectValue placeholder="Seleccione profesional" />
                        </SelectTrigger>
                        <SelectContent>
                          {doctors.map(doc => (
                            <SelectItem key={doc.id} value={doc.id}>
                              {doc.name} - {doc.specialty}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="description">
                        Descripción Detallada (Diagnóstico, Tratamiento, Resultados) <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        id="description"
                        value={addForm.description}
                        onChange={(e) => setAddForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Describa el procedimiento, diagnóstico, tratamiento, observaciones, resultados de laboratorio..."
                        rows={6}
                        className="resize-none"
                      />
                      <p className="text-sm text-gray-500">
                        {addForm.description.length} caracteres
                      </p>
                    </div>

                    {/* Sección de Archivos */}
                    <div className="space-y-2 md:col-span-2">
                      <Label>
                        Archivos Adjuntos (Radiografías, Tomografías, Análisis, Imágenes)
                      </Label>
                      <div className="border-2 border-dashed border-orange-200 rounded-lg p-4 bg-orange-50/30">
                        <div className="flex flex-col items-center gap-2">
                          <Upload className="h-8 w-8 text-orange-600" />
                          <p className="text-sm text-gray-600 text-center">
                            Arrastra archivos aquí o haz clic para seleccionar
                          </p>
                          <p className="text-xs text-gray-500">
                            Formatos: JPG, PNG, PDF, GIF (Máximo 10MB por archivo)
                          </p>
                          <Input
                            type="file"
                            accept="image/jpeg,image/png,image/jpg,application/pdf,image/gif"
                            multiple
                            onChange={handleFileUpload}
                            className="mt-2"
                          />
                        </div>

                        {uploadedFiles.length > 0 && (
                          <div className="mt-4 space-y-2">
                            <p className="text-sm font-medium">Archivos cargados:</p>
                            {uploadedFiles.map((file) => (
                              <div
                                key={file.id}
                                className="flex items-center justify-between p-2 bg-white rounded border"
                              >
                                <div className="flex items-center gap-2 flex-1">
                                  {getFileIcon(file.fileType)}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm truncate">{file.fileName}</p>
                                    <p className="text-xs text-gray-500">{formatFileSize(file.fileSize)}</p>
                                  </div>
                                </div>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => removeFile(file.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Button
                      onClick={handleRegister}
                      disabled={!selectedClientId || !selectedPetId || !addForm.eventType || !addForm.professionalId || !addForm.description.trim()}
                      className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Registrar Evento Clínico
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog de Detalle */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-orange-800">Detalle del Registro Clínico</DialogTitle>
            <DialogDescription>
              Información completa del evento clínico
            </DialogDescription>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-600">Fecha</Label>
                  <p className="mt-1">{format(new Date(selectedRecord.date), "PPP", { locale: es })}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Tipo de Evento</Label>
                  <p className="mt-1">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                      {selectedRecord.eventType}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-gray-600">Profesional Responsable</Label>
                <p className="mt-1">{getDoctorName(selectedRecord.professionalId)}</p>
              </div>

              <div>
                <Label className="text-gray-600">Mascota</Label>
                <p className="mt-1">
                  {getPetName(selectedRecord.petId)} - {getPetSpecies(selectedRecord.petId)}
                </p>
              </div>

              <div>
                <Label className="text-gray-600">Dueño</Label>
                <p className="mt-1">
                  {getClientName(pets.find(p => p.id === selectedRecord.petId)?.clientId || "")}
                </p>
              </div>

              <div>
                <Label className="text-gray-600">Descripción Completa</Label>
                <div className="mt-1 p-4 bg-gray-50 rounded-lg border">
                  <p className="whitespace-pre-wrap">{selectedRecord.description}</p>
                </div>
              </div>

              {selectedRecord.attachments && selectedRecord.attachments.length > 0 && (
                <div>
                  <Label className="text-gray-600">Archivos Adjuntos ({selectedRecord.attachments.length})</Label>
                  <div className="mt-2 space-y-2">
                    {selectedRecord.attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {getFileIcon(attachment.fileType)}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{attachment.fileName}</p>
                            <p className="text-xs text-gray-600">
                              {formatFileSize(attachment.fileSize)} • 
                              Subido: {format(new Date(attachment.uploadedAt), "dd/MM/yyyy HH:mm")}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadFile(attachment)}
                          className="border-orange-300 hover:bg-orange-100"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Descargar
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}