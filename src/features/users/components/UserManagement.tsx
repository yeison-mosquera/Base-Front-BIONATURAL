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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../../components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { Separator } from '../../../components/ui/separator';
import { ScrollArea } from '../../../components/ui/scroll-area';
import { Checkbox } from '../../../components/ui/checkbox';
import { toast } from 'sonner';
import { usePersistedState, STORAGE_KEYS } from '../../../shared/utils/storage';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Shield, 
  Users, 
  Eye, 
  EyeOff,
  UserCheck,
  UserX,
  Lock,
  Unlock,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Info,
  CreditCard,
  Building2
} from 'lucide-react';

// Definición de tipos
interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  documentType: 'Cédula' | 'Pasaporte' | 'Tarjeta de identidad';
  documentNumber: string;
  role: string;
  isActive: boolean;
  lastLogin: string;
  createdAt: string;
  avatar?: string;
  permissions?: string[];
}

// Tipos de documento
const DOCUMENT_TYPES = [
  { value: 'Cédula', label: 'Cédula' },
  { value: 'Pasaporte', label: 'Pasaporte' },
  { value: 'Tarjeta de identidad', label: 'Tarjeta de identidad' }
];

// Roles disponibles
const AVAILABLE_ROLES = [
  { value: 'Administrador', label: 'Administrador', color: 'bg-red-100 text-red-800' },
  { value: 'Vendedor', label: 'Vendedor', color: 'bg-blue-100 text-blue-800' },
  { value: 'Bodega', label: 'Bodega', color: 'bg-green-100 text-green-800' },
  { value: 'Contador', label: 'Contador', color: 'bg-purple-100 text-purple-800' },
  { value: 'Cliente', label: 'Cliente', color: 'bg-gray-100 text-gray-800' }
];

// Usuarios de ejemplo
const SAMPLE_USERS: User[] = [
  {
    id: '1',
    firstName: 'Ana',
    lastName: 'García',
    email: 'ana.garcia@naturista.com',
    phone: '+57 300 123 4567',
    address: 'Calle Principal 123',
    city: 'Bogotá',
    documentType: 'Cédula',
    documentNumber: '1234567890',
    role: 'Administrador',
    isActive: true,
    lastLogin: '2024-01-20 10:30',
    createdAt: '2024-01-15',
    permissions: ['all']
  },
  {
    id: '2',
    firstName: 'Carlos',
    lastName: 'Mendoza',
    email: 'carlos.mendoza@naturista.com',
    phone: '+57 310 234 5678',
    address: 'Avenida Verde 456',
    city: 'Medellín',
    documentType: 'Cédula',
    documentNumber: '2345678901',
    role: 'Vendedor',
    isActive: true,
    lastLogin: '2024-01-20 09:15',
    createdAt: '2024-01-16',
    permissions: ['sales', 'clients']
  },
  {
    id: '3',
    firstName: 'María',
    lastName: 'López',
    email: 'maria.lopez@naturista.com',
    phone: '+57 320 345 6789',
    address: 'Boulevard Eco 789',
    city: 'Cali',
    documentType: 'Cédula',
    documentNumber: '3456789012',
    role: 'Bodega',
    isActive: true,
    lastLogin: '2024-01-19 16:45',
    createdAt: '2024-01-17',
    permissions: ['inventory', 'products']
  },
  {
    id: '4',
    firstName: 'Roberto',
    lastName: 'Silva',
    email: 'roberto.silva@naturista.com',
    phone: '+57 330 456 7890',
    address: 'Calle Contador 321',
    city: 'Barranquilla',
    documentType: 'Cédula',
    documentNumber: '4567890123',
    role: 'Contador',
    isActive: true,
    lastLogin: '2024-01-19 11:20',
    createdAt: '2024-01-18',
    permissions: ['reports', 'financial']
  },
  {
    id: '5',
    firstName: 'Laura',
    lastName: 'Jiménez',
    email: 'laura.jimenez@gmail.com',
    phone: '+57 340 567 8901',
    address: 'Residencial Verde 654',
    city: 'Cartagena',
    documentType: 'Pasaporte',
    documentNumber: 'AB123456',
    role: 'Cliente',
    isActive: true,
    lastLogin: '2024-01-20 14:30',
    createdAt: '2024-01-19',
    permissions: ['profile']
  },
  {
    id: '6',
    firstName: 'José',
    lastName: 'Ramírez',
    email: 'jose.ramirez@email.com',
    phone: '+57 350 678 9012',
    address: 'Colonia Naturaleza 987',
    city: 'Bucaramanga',
    documentType: 'Cédula',
    documentNumber: '6789012345',
    role: 'Cliente',
    isActive: false,
    lastLogin: '2024-01-15 08:45',
    createdAt: '2024-01-10',
    permissions: ['profile']
  }
];

const ITEMS_PER_PAGE = 5;

export function UserManagement() {
  const [users, setUsers] = usePersistedState<User[]>(STORAGE_KEYS.USERS, SAMPLE_USERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'edit'>('list');

  // Estados del formulario
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    documentType: 'Cédula' as User['documentType'],
    documentNumber: '',
    role: 'Cliente',
    isActive: true
  });

  // Filtrar usuarios
  const filteredUsers = users.filter(user => {
    const fullName = `${user.firstName} ${user.lastName}`;
    const matchesSearch = fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && user.isActive) ||
                         (statusFilter === 'inactive' && !user.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Paginación
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Limpiar formulario
  const clearForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      documentType: 'Cédula',
      documentNumber: '',
      role: 'Cliente',
      isActive: true
    });
    setSelectedUser(null);
  };

  // Crear usuario
  const handleCreateUser = () => {
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim()) {
      toast.error('Nombre, apellido y email son obligatorios');
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      city: formData.city,
      documentType: formData.documentType,
      documentNumber: formData.documentNumber,
      role: formData.role,
      isActive: formData.isActive,
      lastLogin: 'Nunca',
      createdAt: new Date().toISOString().split('T')[0],
      permissions: getDefaultPermissions(formData.role)
    };

    setUsers(prev => [...prev, newUser]);
    setIsCreateModalOpen(false);
    setCurrentView('list');
    clearForm();
    toast.success(`Usuario "${newUser.firstName} ${newUser.lastName}" creado exitosamente`);
  };

  // Actualizar usuario
  const handleUpdateUser = () => {
    if (!selectedUser || !formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim()) {
      toast.error('Datos del usuario incompletos');
      return;
    }

    setUsers(prev => prev.map(user => 
      user.id === selectedUser.id 
        ? {
            ...user,
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            documentType: formData.documentType,
            documentNumber: formData.documentNumber,
            role: formData.role,
            isActive: formData.isActive,
            permissions: getDefaultPermissions(formData.role)
          }
        : user
    ));

    setIsEditModalOpen(false);
    setCurrentView('list');
    clearForm();
    toast.success(`Usuario "${formData.firstName} ${formData.lastName}" actualizado exitosamente`);
  };

  // Cambiar estado del usuario
  const handleToggleUserStatus = (userId: string) => {
    setUsers(prev => prev.map(user => 
      user.id === userId 
        ? { ...user, isActive: !user.isActive }
        : user
    ));

    const user = users.find(u => u.id === userId);
    if (user) {
      toast.success(`Usuario "${user.firstName} ${user.lastName}" ${user.isActive ? 'desactivado' : 'activado'}`);
    }
  };

  // Eliminar usuario
  const handleDeleteUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    setUsers(prev => prev.filter(user => user.id !== userId));
    toast.success(`Usuario "${user?.firstName} ${user?.lastName}" eliminado exitosamente`);
  };

  // Abrir modal de edición
  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      documentType: user.documentType,
      documentNumber: user.documentNumber,
      role: user.role,
      isActive: user.isActive
    });
    setCurrentView('edit');
  };

  // Abrir modal de detalle
  const openDetailModal = (user: User) => {
    setSelectedUser(user);
    setIsDetailModalOpen(true);
  };

  // Abrir modal de roles
  const openRoleModal = (user: User) => {
    setSelectedUser(user);
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      documentType: user.documentType,
      documentNumber: user.documentNumber,
      role: user.role,
      isActive: user.isActive
    });
    setIsRoleModalOpen(true);
  };

  // Obtener permisos por defecto según el rol
  const getDefaultPermissions = (role: string): string[] => {
    switch (role) {
      case 'Administrador':
        return ['all'];
      case 'Vendedor':
        return ['sales', 'clients', 'products_read'];
      case 'Bodega':
        return ['inventory', 'products', 'purchases'];
      case 'Contador':
        return ['reports', 'financial', 'purchases_read'];
      case 'Cliente':
        return ['profile'];
      default:
        return ['profile'];
    }
  };

  // Obtener color del rol
  const getRoleColor = (role: string) => {
    const roleData = AVAILABLE_ROLES.find(r => r.value === role);
    return roleData?.color || 'bg-gray-100 text-gray-800';
  };

  // Obtener iniciales del usuario
  const getUserInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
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
              <h2>Registrar Nuevo Usuario</h2>
              <p className="text-muted-foreground">Complete la información del nuevo usuario</p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Información del Usuario</CardTitle>
            <CardDescription>Los campos marcados con * son obligatorios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">Nombre *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="Ej: Ana"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Apellido *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Ej: García López"
                />
              </div>
              <div>
                <Label htmlFor="documentType">Tipo de Documento</Label>
                <Select value={formData.documentType} onValueChange={(value: User['documentType']) => setFormData(prev => ({ ...prev, documentType: value }))}>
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
                <Label htmlFor="documentNumber">Número de Documento</Label>
                <Input
                  id="documentNumber"
                  type="number"
                  value={formData.documentNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, documentNumber: e.target.value }))}
                  placeholder="Ej: 1234567890"
                />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="usuario@email.com"
                />
              </div>
              <div>
                <Label htmlFor="role">Rol</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_ROLES.map(role => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="phone">Celular</Label>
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
            </div>
            
            <div>
              <Label htmlFor="address">Dirección</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Dirección completa del usuario..."
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="city">Ciudad</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                placeholder="Ej: Bogotá"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="isActive">Usuario activo</Label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={handleCreateUser} className="flex-1">
                <Plus className="h-4 w-4 mr-2" />
                Crear Usuario
              </Button>
              <Button variant="outline" onClick={() => setCurrentView('list')} className="flex-1">
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentView === 'edit' && selectedUser) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Actualizar Usuario</h2>
            <p className="text-muted-foreground">Modificar información de {selectedUser.firstName} {selectedUser.lastName}</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Información del Usuario</CardTitle>
            <CardDescription>Actualice los datos necesarios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-firstName">Nombre *</Label>
                <Input
                  id="edit-firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-lastName">Apellido *</Label>
                <Input
                  id="edit-lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-documentType">Tipo de Documento</Label>
                <Select value={formData.documentType} onValueChange={(value: User['documentType']) => setFormData(prev => ({ ...prev, documentType: value }))}>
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
                <Label htmlFor="edit-documentNumber">Número de Documento</Label>
                <Input
                  id="edit-documentNumber"
                  type="number"
                  value={formData.documentNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, documentNumber: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-role">Rol</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_ROLES.map(role => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-phone">Celular</Label>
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
              <Label htmlFor="edit-city">Ciudad</Label>
              <Input
                id="edit-city"
                value={formData.city}
                onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="edit-isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="edit-isActive">Usuario activo</Label>
            </div>

            <div className="text-sm text-muted-foreground space-y-1">
              <div>Usuario creado: {selectedUser.createdAt}</div>
              <div>Último acceso: {selectedUser.lastLogin}</div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={handleUpdateUser} className="flex-1">
                <Edit className="h-4 w-4 mr-2" />
                Actualizar Usuario
              </Button>
              <Button variant="outline" onClick={() => setCurrentView('list')} className="flex-1">
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Users className="h-6 w-6" />
            Gestión de Usuarios
          </h2>
          <p className="text-muted-foreground">
            Administra todos los usuarios del sistema ({filteredUsers.length} usuarios)
          </p>
        </div>
        
        <Button onClick={() => { clearForm(); setCurrentView('create'); }}>
          <Plus className="h-4 w-4 mr-2" />
          Registrar Usuario
        </Button>
      </div>

      {/* Búsqueda y filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filtrar por rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los roles</SelectItem>
                  {AVAILABLE_ROLES.map(role => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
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
                  <SelectItem value="active">Activos</SelectItem>
                  <SelectItem value="inactive">Inactivos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de usuarios */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
          <CardDescription>
            Mostrando {paginatedUsers.length} de {filteredUsers.length} usuarios
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Último Acceso</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.avatar} alt={`${user.firstName} ${user.lastName}`} />
                        <AvatarFallback>
                          {getUserInitials(user.firstName, user.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{user.firstName} {user.lastName}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </div>
                        {user.phone && (
                          <div className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {user.phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getRoleColor(user.role)}>
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={user.isActive}
                        onCheckedChange={() => handleToggleUserStatus(user.id)}
                        size="sm"
                      />
                      <span className="text-sm">
                        {user.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {user.lastLogin}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openDetailModal(user)}
                        title="Ver detalle"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditModal(user)}
                        title="Editar usuario"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" title="Eliminar usuario">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. El usuario "{user.firstName} {user.lastName}" será eliminado permanentemente del sistema.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeleteUser(user.id)}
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

      {/* Modal: Ver Detalle del Usuario */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              Detalle del Usuario
            </DialogTitle>
            <DialogDescription>
              Información completa de {selectedUser?.firstName} {selectedUser?.lastName}
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={selectedUser.avatar} alt={`${selectedUser.firstName} ${selectedUser.lastName}`} />
                  <AvatarFallback className="text-2xl">
                    {getUserInitials(selectedUser.firstName, selectedUser.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedUser.firstName} {selectedUser.lastName}</h3>
                  <Badge className={getRoleColor(selectedUser.role)}>
                    {selectedUser.role}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {selectedUser.email}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Celular</Label>
                  <p className="font-medium flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {selectedUser.phone || 'No especificado'}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Tipo de Documento</Label>
                  <p className="font-medium flex items-center gap-1">
                    <CreditCard className="h-4 w-4" />
                    {selectedUser.documentType}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Número de Documento</Label>
                  <p className="font-medium">{selectedUser.documentNumber || 'No especificado'}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Dirección</Label>
                  <p className="font-medium flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {selectedUser.address || 'No especificada'}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Ciudad</Label>
                  <p className="font-medium flex items-center gap-1">
                    <Building2 className="h-4 w-4" />
                    {selectedUser.city || 'No especificada'}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Estado</Label>
                  <Badge variant={selectedUser.isActive ? "default" : "secondary"}>
                    {selectedUser.isActive ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Fecha de Creación</Label>
                  <p className="font-medium">{selectedUser.createdAt}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Último Acceso</Label>
                  <p className="font-medium">{selectedUser.lastLogin}</p>
                </div>
              </div>

              {selectedUser.permissions && selectedUser.permissions.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-muted-foreground">Permisos</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedUser.permissions.map((permission, index) => (
                        <Badge key={index} variant="outline">{permission}</Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Asignar Rol/Permisos */}
      <Dialog open={isRoleModalOpen} onOpenChange={setIsRoleModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Asignar Rol y Permisos</DialogTitle>
            <DialogDescription>
              Gestionar el rol y permisos de: {selectedUser?.firstName} {selectedUser?.lastName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Rol Actual</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_ROLES.map(role => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Permisos por Rol</Label>
              <div className="mt-2 p-3 bg-gray-50 rounded-md">
                <div className="text-sm space-y-1">
                  {getDefaultPermissions(formData.role).map((permission, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-green-600" />
                      <span>{permission}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRoleModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => {
              if (selectedUser) {
                handleUpdateUser();
                setIsRoleModalOpen(false);
              }
            }}>
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
