import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Switch } from '../../../components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../../components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { Separator } from '../../../components/ui/separator';
import { toast } from 'sonner';
import { usePersistedState, STORAGE_KEYS } from '../../../shared/utils/storage';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Info,
  CreditCard,
  Building2,
  UserCheck,
  Briefcase,
  DollarSign
} from 'lucide-react';

// Definición de tipos
interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  documentType: 'Cédula de Ciudadanía' | 'Cédula de Extranjería' | 'Pasaporte' | 'Tarjeta de Identidad';
  documentNumber: string;
  phone: string;
  email: string;
  address: string;
  birthDate: string;
  position: 'Administrador' | 'Vendedor';
  salary: number;
  hireDate: string;
  isActive: boolean;
  avatar?: string;
}

// Tipos de documento
const DOCUMENT_TYPES = [
  { value: 'Cédula de Ciudadanía', label: 'Cédula de Ciudadanía' },
  { value: 'Cédula de Extranjería', label: 'Cédula de Extranjería' },
  { value: 'Pasaporte', label: 'Pasaporte' },
  { value: 'Tarjeta de Identidad', label: 'Tarjeta de Identidad' }
];

// Cargos disponibles
const AVAILABLE_POSITIONS = [
  { value: 'Administrador', label: 'Administrador', color: 'bg-red-100 text-red-800' },
  { value: 'Vendedor', label: 'Vendedor', color: 'bg-blue-100 text-blue-800' }
];

// Empleados de ejemplo
const SAMPLE_EMPLOYEES: Employee[] = [
  {
    id: '1',
    firstName: 'Ana',
    lastName: 'García Martínez',
    documentType: 'Cédula de Ciudadanía',
    documentNumber: '1234567890',
    phone: '+57 300 123 4567',
    email: 'ana.garcia@bionatural.com',
    address: 'Calle Principal 123',
    birthDate: '1990-05-15',
    position: 'Administrador',
    salary: 3500000,
    hireDate: '2023-01-15',
    isActive: true
  },
  {
    id: '2',
    firstName: 'Carlos',
    lastName: 'Mendoza Silva',
    documentType: 'Cédula de Ciudadanía',
    documentNumber: '2345678901',
    phone: '+57 310 234 5678',
    email: 'carlos.mendoza@bionatural.com',
    address: 'Avenida Verde 456',
    birthDate: '1988-08-20',
    position: 'Vendedor',
    salary: 2200000,
    hireDate: '2023-03-10',
    isActive: true
  },
  {
    id: '3',
    firstName: 'María',
    lastName: 'López Hernández',
    documentType: 'Cédula de Extranjería',
    documentNumber: '3456789012',
    phone: '+57 320 345 6789',
    email: 'maria.lopez@bionatural.com',
    address: 'Boulevard Eco 789',
    birthDate: '1992-12-03',
    position: 'Vendedor',
    salary: 2200000,
    hireDate: '2023-06-01',
    isActive: true
  },
  {
    id: '4',
    firstName: 'Roberto',
    lastName: 'Silva Rojas',
    documentType: 'Cédula de Ciudadanía',
    documentNumber: '4567890123',
    phone: '+57 330 456 7890',
    email: 'roberto.silva@bionatural.com',
    address: 'Calle Contador 321',
    birthDate: '1985-03-25',
    position: 'Administrador',
    salary: 3800000,
    hireDate: '2022-09-15',
    isActive: true
  },
  {
    id: '5',
    firstName: 'Laura',
    lastName: 'Jiménez Castro',
    documentType: 'Pasaporte',
    documentNumber: '5678901234',
    phone: '+57 340 567 8901',
    email: 'laura.jimenez@bionatural.com',
    address: 'Residencial Verde 654',
    birthDate: '1995-07-18',
    position: 'Vendedor',
    salary: 2000000,
    hireDate: '2024-01-10',
    isActive: false
  },
  {
    id: '6',
    firstName: 'José',
    lastName: 'Ramírez Gómez',
    documentType: 'Tarjeta de Identidad',
    documentNumber: '6789012345',
    phone: '+57 350 678 9012',
    email: 'jose.ramirez@bionatural.com',
    address: 'Colonia Naturaleza 987',
    birthDate: '1991-11-08',
    position: 'Vendedor',
    salary: 2100000,
    hireDate: '2023-08-20',
    isActive: true
  }
];

const ITEMS_PER_PAGE = 5;

export function EmployeeManagement() {
  const [employees, setEmployees] = usePersistedState<Employee[]>(STORAGE_KEYS.EMPLOYEES || 'employees', SAMPLE_EMPLOYEES);
  const [searchTerm, setSearchTerm] = useState('');
  const [positionFilter, setPositionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'edit'>('list');

  // Estados del formulario
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    documentType: 'Cédula de Ciudadanía' as Employee['documentType'],
    documentNumber: '',
    phone: '',
    email: '',
    address: '',
    birthDate: '',
    position: 'Vendedor' as Employee['position'],
    salary: 0,
    hireDate: '',
    isActive: true
  });

  // Filtrar empleados
  const filteredEmployees = employees.filter(employee => {
    const fullName = `${employee.firstName} ${employee.lastName}`;
    const matchesSearch = fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.documentNumber.includes(searchTerm);
    const matchesPosition = positionFilter === 'all' || employee.position === positionFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && employee.isActive) ||
                         (statusFilter === 'inactive' && !employee.isActive);
    
    return matchesSearch && matchesPosition && matchesStatus;
  });

  // Paginación
  const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedEmployees = filteredEmployees.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Limpiar formulario
  const clearForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      documentType: 'Cédula de Ciudadanía',
      documentNumber: '',
      phone: '',
      email: '',
      address: '',
      birthDate: '',
      position: 'Vendedor',
      salary: 0,
      hireDate: '',
      isActive: true
    });
    setSelectedEmployee(null);
  };

  // Crear empleado
  const handleCreateEmployee = () => {
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.documentNumber.trim()) {
      toast.error('Nombre, apellido y documento son obligatorios');
      return;
    }

    const newEmployee: Employee = {
      id: Date.now().toString(),
      firstName: formData.firstName,
      lastName: formData.lastName,
      documentType: formData.documentType,
      documentNumber: formData.documentNumber,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      birthDate: formData.birthDate,
      position: formData.position,
      salary: formData.salary,
      hireDate: formData.hireDate,
      isActive: formData.isActive
    };

    setEmployees(prev => [...prev, newEmployee]);
    setCurrentView('list');
    clearForm();
    toast.success(`Empleado "${newEmployee.firstName} ${newEmployee.lastName}" creado exitosamente`);
  };

  // Actualizar empleado
  const handleUpdateEmployee = () => {
    if (!selectedEmployee || !formData.firstName.trim() || !formData.lastName.trim() || !formData.documentNumber.trim()) {
      toast.error('Datos del empleado incompletos');
      return;
    }

    setEmployees(prev => prev.map(employee => 
      employee.id === selectedEmployee.id 
        ? {
            ...employee,
            firstName: formData.firstName,
            lastName: formData.lastName,
            documentType: formData.documentType,
            documentNumber: formData.documentNumber,
            phone: formData.phone,
            email: formData.email,
            address: formData.address,
            birthDate: formData.birthDate,
            position: formData.position,
            salary: formData.salary,
            hireDate: formData.hireDate,
            isActive: formData.isActive
          }
        : employee
    ));

    setCurrentView('list');
    clearForm();
    toast.success(`Empleado "${formData.firstName} ${formData.lastName}" actualizado exitosamente`);
  };

  // Cambiar estado del empleado
  const handleToggleEmployeeStatus = (employeeId: string) => {
    setEmployees(prev => prev.map(employee => 
      employee.id === employeeId 
        ? { ...employee, isActive: !employee.isActive }
        : employee
    ));

    const employee = employees.find(e => e.id === employeeId);
    if (employee) {
      toast.success(`Empleado "${employee.firstName} ${employee.lastName}" ${employee.isActive ? 'desactivado' : 'activado'}`);
    }
  };

  // Eliminar empleado
  const handleDeleteEmployee = (employeeId: string) => {
    const employee = employees.find(e => e.id === employeeId);
    setEmployees(prev => prev.filter(employee => employee.id !== employeeId));
    toast.success(`Empleado "${employee?.firstName} ${employee?.lastName}" eliminado exitosamente`);
  };

  // Abrir modal de edición
  const openEditModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setFormData({
      firstName: employee.firstName,
      lastName: employee.lastName,
      documentType: employee.documentType,
      documentNumber: employee.documentNumber,
      phone: employee.phone,
      email: employee.email,
      address: employee.address,
      birthDate: employee.birthDate,
      position: employee.position,
      salary: employee.salary,
      hireDate: employee.hireDate,
      isActive: employee.isActive
    });
    setCurrentView('edit');
  };

  // Abrir modal de detalle
  const openDetailModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDetailModalOpen(true);
  };

  // Obtener color del cargo
  const getPositionColor = (position: string) => {
    const positionData = AVAILABLE_POSITIONS.find(p => p.value === position);
    return positionData?.color || 'bg-gray-100 text-gray-800';
  };

  // Obtener iniciales del empleado
  const getEmployeeInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  // Formatear moneda
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (currentView === 'create') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setCurrentView('list')}>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Volver al Listado
            </Button>
            <div>
              <h2>Registrar Nuevo Empleado</h2>
              <p className="text-muted-foreground">Complete la información del nuevo empleado</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Datos Personales */}
          <Card>
            <CardHeader>
              <CardTitle>Datos Personales</CardTitle>
              <CardDescription>Información básica del empleado</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="firstName">Nombre Completo *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="Ej: Ana María"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Apellidos *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Ej: García López"
                />
              </div>
              <div>
                <Label htmlFor="documentType">Tipo de Documento</Label>
                <Select value={formData.documentType} onValueChange={(value: Employee['documentType']) => setFormData(prev => ({ ...prev, documentType: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map(docType => (
                      <SelectItem key={docType.value} value={docType.value}>
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-4 w-4" />
                          {docType.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="documentNumber">Número de Documento *</Label>
                <Input
                  id="documentNumber"
                  type="number"
                  value={formData.documentNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, documentNumber: e.target.value }))}
                  placeholder="Ej: 1234567890"
                />
              </div>
              <div>
                <Label htmlFor="phone">Teléfono</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+57 300 123 4567"
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="empleado@bionatural.com"
                />
              </div>
              <div>
                <Label htmlFor="address">Dirección</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Dirección completa del empleado..."
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="birthDate">Fecha de Nacimiento</Label>
                <Input
                  id="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, birthDate: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* Datos Laborales */}
          <Card>
            <CardHeader>
              <CardTitle>Datos Laborales</CardTitle>
              <CardDescription>Información del cargo y contrato</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="position">Cargo</Label>
                <Select value={formData.position} onValueChange={(value: Employee['position']) => setFormData(prev => ({ ...prev, position: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_POSITIONS.map(position => (
                      <SelectItem key={position.value} value={position.value}>
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4" />
                          {position.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="salary">Sueldo</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="salary"
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData(prev => ({ ...prev, salary: Number(e.target.value) }))}
                    placeholder="2500000"
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="hireDate">Fecha de Ingreso</Label>
                <Input
                  id="hireDate"
                  type="date"
                  value={formData.hireDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, hireDate: e.target.value }))}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="isActive">Empleado activo</Label>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-3 pt-4">
          <Button onClick={handleCreateEmployee} className="flex-1">
            <Plus className="h-4 w-4 mr-2" />
            Guardar Empleado
          </Button>
          <Button variant="outline" onClick={() => setCurrentView('list')} className="flex-1">
            Cancelar
          </Button>
        </div>
      </div>
    );
  }

  if (currentView === 'edit' && selectedEmployee) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Actualizar Empleado</h2>
            <p className="text-muted-foreground">Modificar información de {selectedEmployee.firstName} {selectedEmployee.lastName}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Datos Personales */}
          <Card>
            <CardHeader>
              <CardTitle>Datos Personales</CardTitle>
              <CardDescription>Información básica del empleado</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="edit-firstName">Nombre Completo *</Label>
                <Input
                  id="edit-firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-lastName">Apellidos *</Label>
                <Input
                  id="edit-lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-documentType">Tipo de Documento</Label>
                <Select value={formData.documentType} onValueChange={(value: Employee['documentType']) => setFormData(prev => ({ ...prev, documentType: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map(docType => (
                      <SelectItem key={docType.value} value={docType.value}>
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-4 w-4" />
                          {docType.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-documentNumber">Número de Documento *</Label>
                <Input
                  id="edit-documentNumber"
                  type="number"
                  value={formData.documentNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, documentNumber: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">Teléfono</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="edit-phone"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-address">Dirección</Label>
                <Textarea
                  id="edit-address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="edit-birthDate">Fecha de Nacimiento</Label>
                <Input
                  id="edit-birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, birthDate: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* Datos Laborales */}
          <Card>
            <CardHeader>
              <CardTitle>Datos Laborales</CardTitle>
              <CardDescription>Información del cargo y contrato</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="edit-position">Cargo</Label>
                <Select value={formData.position} onValueChange={(value: Employee['position']) => setFormData(prev => ({ ...prev, position: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_POSITIONS.map(position => (
                      <SelectItem key={position.value} value={position.value}>
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4" />
                          {position.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-salary">Sueldo</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="edit-salary"
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData(prev => ({ ...prev, salary: Number(e.target.value) }))}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-hireDate">Fecha de Ingreso</Label>
                <Input
                  id="edit-hireDate"
                  type="date"
                  value={formData.hireDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, hireDate: e.target.value }))}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="edit-isActive">Empleado activo</Label>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-3 pt-4">
          <Button onClick={handleUpdateEmployee} className="flex-1">
            <Edit className="h-4 w-4 mr-2" />
            Actualizar Empleado
          </Button>
          <Button variant="outline" onClick={() => setCurrentView('list')} className="flex-1">
            Cancelar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Briefcase className="h-6 w-6" />
            Gestión de Empleados
          </h2>
          <p className="text-muted-foreground">
            Administra todos los empleados registrados en el sistema
          </p>
        </div>
        
        <Button onClick={() => { clearForm(); setCurrentView('create'); }}>
          <Plus className="h-4 w-4 mr-2" />
          Registrar Empleado
        </Button>
      </div>

      {/* Búsqueda y filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre o documento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={positionFilter} onValueChange={setPositionFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Cargo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los cargos</SelectItem>
                  {AVAILABLE_POSITIONS.map(position => (
                    <SelectItem key={position.value} value={position.value}>
                      {position.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="active">Activo</SelectItem>
                  <SelectItem value="inactive">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de empleados */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Empleados</CardTitle>
          <CardDescription>
            Mostrando {paginatedEmployees.length} de {filteredEmployees.length} empleados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre Completo</TableHead>
                <TableHead>Documento</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Fecha de Ingreso</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedEmployees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={employee.avatar} alt={`${employee.firstName} ${employee.lastName}`} />
                        <AvatarFallback>
                          {getEmployeeInitials(employee.firstName, employee.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{employee.firstName} {employee.lastName}</div>
                        {employee.email && (
                          <div className="text-sm text-muted-foreground flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {employee.email}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{employee.documentNumber}</TableCell>
                  <TableCell>
                    <Badge className={getPositionColor(employee.position)}>
                      {employee.position}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={employee.isActive}
                        onCheckedChange={() => handleToggleEmployeeStatus(employee.id)}
                        size="sm"
                      />
                      <span className="text-sm">
                        {employee.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {employee.hireDate}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openDetailModal(employee)}
                        title="Ver detalle"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditModal(employee)}
                        title="Editar empleado"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" title="Eliminar empleado">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Eliminar Empleado</AlertDialogTitle>
                            <AlertDialogDescription>
                              ¿Está seguro de eliminar a {employee.firstName} {employee.lastName}? Esta acción no se puede deshacer.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeleteEmployee(employee.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                Página {currentPage} de {totalPages}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Siguiente
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal: Ver Detalle del Empleado */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              Detalle del Empleado
            </DialogTitle>
            <DialogDescription>
              Información completa de {selectedEmployee?.firstName} {selectedEmployee?.lastName}
            </DialogDescription>
          </DialogHeader>
          
          {selectedEmployee && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={selectedEmployee.avatar} alt={`${selectedEmployee.firstName} ${selectedEmployee.lastName}`} />
                  <AvatarFallback className="text-2xl">
                    {getEmployeeInitials(selectedEmployee.firstName, selectedEmployee.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedEmployee.firstName} {selectedEmployee.lastName}</h3>
                  <Badge className={getPositionColor(selectedEmployee.position)}>
                    {selectedEmployee.position}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-3">Información Personal</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Tipo de Documento</Label>
                    <p className="font-medium flex items-center gap-1">
                      <CreditCard className="h-4 w-4" />
                      {selectedEmployee.documentType}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Número de Documento</Label>
                    <p className="font-medium">
                      {selectedEmployee.documentNumber}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Fecha de Nacimiento</Label>
                    <p className="font-medium flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {selectedEmployee.birthDate || 'No especificada'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Email</Label>
                    <p className="font-medium flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      {selectedEmployee.email || 'No especificado'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Teléfono</Label>
                    <p className="font-medium flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      {selectedEmployee.phone || 'No especificado'}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Dirección</Label>
                    <p className="font-medium flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {selectedEmployee.address || 'No especificada'}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-3">Información Laboral</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Sueldo</Label>
                    <p className="font-medium flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      {formatCurrency(selectedEmployee.salary)}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Fecha de Ingreso</Label>
                    <p className="font-medium flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {selectedEmployee.hireDate}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Estado</Label>
                    <Badge variant={selectedEmployee.isActive ? "default" : "secondary"}>
                      {selectedEmployee.isActive ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Cerrar
            </Button>
            {selectedEmployee && (
              <>
                <Button onClick={() => {
                  setIsDetailModalOpen(false);
                  openEditModal(selectedEmployee);
                }}>
                  Editar
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    handleToggleEmployeeStatus(selectedEmployee.id);
                    setIsDetailModalOpen(false);
                  }}
                >
                  {selectedEmployee.isActive ? 'Desactivar' : 'Activar'}
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">Eliminar</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Eliminar Empleado</AlertDialogTitle>
                      <AlertDialogDescription>
                        ¿Está seguro de eliminar a {selectedEmployee.firstName} {selectedEmployee.lastName}? Esta acción no se puede deshacer.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => {
                          handleDeleteEmployee(selectedEmployee.id);
                          setIsDetailModalOpen(false);
                        }}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Eliminar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
