import React, { useState, useMemo } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Badge } from '../../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../../components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { Textarea } from '../../../components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { Switch } from '../../../components/ui/switch';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { usePersistedState, STORAGE_KEYS, validators, validateFields, generateId, getCurrentDate } from '../../../shared/utils/storage';
import { 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  User,
  FileText,
  Calendar as CalendarIcon,
  IdCard
} from 'lucide-react';

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  cellphone: string;
  documentType: 'CC' | 'TI' | 'CE' | 'PEP' | 'NIT';
  documentNumber: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  status: 'Activo' | 'Inactivo';
  registrationDate: string;
  lastPurchase?: string;
  notes?: string;
  profilePhoto?: string;
  createdDate: string;
  updatedDate: string;
}

// Datos de ejemplo
const SAMPLE_CLIENTS: Client[] = [
  {
    id: '1',
    firstName: 'María',
    lastName: 'González',
    email: 'maria.gonzalez@email.com',
    cellphone: '+57 300 123 4567',
    documentType: 'CC',
    documentNumber: '1234567890',
    address: {
      street: 'Av. Naturaleza 123',
      city: 'Ciudad Verde',
      state: 'Estado Natural',
      zipCode: '12345'
    },
    status: 'Activo',
    registrationDate: '2023-01-15',
    lastPurchase: '2024-01-10',
    notes: 'Cliente muy fiel, prefiere productos orgánicos premium',
    createdDate: '2023-01-15',
    updatedDate: '2024-01-10'
  },
  {
    id: '2',
    firstName: 'Carlos',
    lastName: 'Mendoza',
    email: 'carlos.mendoza@email.com',
    cellphone: '+57 301 234 5678',
    documentType: 'CC',
    documentNumber: '2345678901',
    address: {
      street: 'Calle Verde 456',
      city: 'Pueblo Orgánico',
      state: 'Estado Natural',
      zipCode: '12346'
    },
    status: 'Activo',
    registrationDate: '2023-03-22',
    lastPurchase: '2024-01-08',
    notes: 'Interesado en suplementos deportivos naturales',
    createdDate: '2023-03-22',
    updatedDate: '2024-01-08'
  },
  {
    id: '3',
    firstName: 'Ana',
    lastName: 'López',
    email: 'ana.lopez@email.com',
    cellphone: '+57 302 345 6789',
    documentType: 'CC',
    documentNumber: '3456789012',
    address: {
      street: 'Paseo Herbal 789',
      city: 'Villa Medicinal',
      state: 'Estado Natural',
      zipCode: '12347'
    },
    status: 'Activo',
    registrationDate: '2023-06-10',
    lastPurchase: '2024-01-05',
    notes: 'Compra principalmente tés e infusiones',
    createdDate: '2023-06-10',
    updatedDate: '2024-01-05'
  },
  {
    id: '4',
    firstName: 'Roberto',
    lastName: 'Silva',
    email: 'roberto.silva@email.com',
    cellphone: '+57 303 456 7890',
    documentType: 'CE',
    documentNumber: '4567890123',
    address: {
      street: 'Jardín Botánico 321',
      city: 'Centro Natural',
      state: 'Estado Natural',
      zipCode: '12348'
    },
    status: 'Activo',
    registrationDate: '2023-08-05',
    lastPurchase: '2023-12-20',
    notes: 'Cliente corporativo, compra para su clínica',
    createdDate: '2023-08-05',
    updatedDate: '2023-12-20'
  },
  {
    id: '5',
    firstName: 'Lucía',
    lastName: 'Ramírez',
    email: 'lucia.ramirez@email.com',
    cellphone: '+57 304 567 8901',
    documentType: 'CC',
    documentNumber: '5678901234',
    address: {
      street: 'Sendero Verde 654',
      city: 'Eco Ciudad',
      state: 'Estado Natural',
      zipCode: '12349'
    },
    status: 'Activo',
    registrationDate: '2022-11-18',
    lastPurchase: '2024-01-12',
    notes: 'Embajadora de marca, influencer de bienestar',
    createdDate: '2022-11-18',
    updatedDate: '2024-01-12'
  },
  {
    id: '6',
    firstName: 'Fernando',
    lastName: 'Castro',
    email: 'fernando.castro@email.com',
    cellphone: '+57 305 678 9012',
    documentType: 'CC',
    documentNumber: '6789012345',
    address: {
      street: 'Plaza Natural 987',
      city: 'Mercado Verde',
      state: 'Estado Natural',
      zipCode: '12350'
    },
    status: 'Inactivo',
    registrationDate: '2023-02-14',
    lastPurchase: '2023-08-15',
    notes: 'Cliente esporádico, compra solo en temporadas específicas',
    createdDate: '2023-02-14',
    updatedDate: '2023-08-15'
  },
  {
    id: '7',
    firstName: 'Patricia',
    lastName: 'Torres',
    email: 'patricia.torres@email.com',
    cellphone: '+57 306 789 0123',
    documentType: 'TI',
    documentNumber: '7890123456',
    address: {
      street: 'Camino Orgánico 159',
      city: 'Bosque Verde',
      state: 'Estado Natural',
      zipCode: '12351'
    },
    status: 'Inactivo',
    registrationDate: '2023-05-30',
    lastPurchase: '2023-11-28',
    notes: 'Cliente inactivo, requiere seguimiento',
    createdDate: '2023-05-30',
    updatedDate: '2023-11-28'
  },
  {
    id: '8',
    firstName: 'Diego',
    lastName: 'Herrera',
    email: 'diego.herrera@email.com',
    cellphone: '+57 307 890 1234',
    documentType: 'CC',
    documentNumber: '8901234567',
    address: {
      street: 'Ruta Medicinal 753',
      city: 'Valle Herbal',
      state: 'Estado Natural',
      zipCode: '12352'
    },
    status: 'Activo',
    registrationDate: '2023-09-12',
    lastPurchase: '2024-01-02',
    notes: 'Nuevo cliente con potencial de crecimiento',
    createdDate: '2023-09-12',
    updatedDate: '2024-01-02'
  }
];

const DOCUMENT_TYPES = [
  { value: 'CC', label: 'Cédula de Ciudadanía' },
  { value: 'TI', label: 'Tarjeta de Identidad' },
  { value: 'CE', label: 'Cédula de Extranjería' },
  { value: 'PEP', label: 'PEP' },
  { value: 'NIT', label: 'NIT' }
];

const CLIENT_STATUS = [
  { value: 'Activo', label: 'Activo', color: 'bg-green-100 text-green-800' },
  { value: 'Inactivo', label: 'Inactivo', color: 'bg-gray-100 text-gray-800' }
];

const ITEMS_PER_PAGE = 5;

export function ClientManagement() {
  // Usar persistencia con localStorage
  const [clients, setClients] = usePersistedState<Client[]>(
    STORAGE_KEYS.CLIENTS,
    SAMPLE_CLIENTS
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'email' | 'registrationDate'>('registrationDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'edit' | 'detail'>('list');
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  
  // Estados del formulario
  const [formData, setFormData] = useState<Partial<Client>>({
    firstName: '',
    lastName: '',
    email: '',
    cellphone: '',
    documentType: 'CC',
    documentNumber: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    status: 'Activo',
    notes: ''
  });

  // Filtrar y ordenar clientes
  const filteredAndSortedClients = useMemo(() => {
    let filtered = clients.filter(client => {
      const fullName = `${client.firstName} ${client.lastName}`.toLowerCase();
      const matchesSearch = fullName.includes(searchTerm.toLowerCase()) ||
                           client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           client.cellphone.includes(searchTerm) ||
                           client.documentNumber.includes(searchTerm) ||
                           client.address.city.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });

    // Ordenamiento
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'name':
          aValue = `${a.firstName} ${a.lastName}`.toLowerCase();
          bValue = `${b.firstName} ${b.lastName}`.toLowerCase();
          break;
        case 'email':
          aValue = a.email.toLowerCase();
          bValue = b.email.toLowerCase();
          break;
        case 'registrationDate':
          aValue = new Date(a.registrationDate);
          bValue = new Date(b.registrationDate);
          break;
        default:
          return 0;
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [clients, searchTerm, statusFilter, sortBy, sortOrder]);

  // Paginación
  const totalPages = Math.ceil(filteredAndSortedClients.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedClients = filteredAndSortedClients.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Limpiar formulario
  const clearForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      cellphone: '',
      documentType: 'CC',
      documentNumber: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: ''
      },
      status: 'Activo',
      notes: ''
    });
    setSelectedClient(null);
  };

  // Validar formulario
  const validateForm = () => {
    const errors: string[] = [];

    if (!formData.firstName?.trim()) {
      errors.push('El nombre es obligatorio');
    }

    if (!formData.lastName?.trim()) {
      errors.push('El apellido es obligatorio');
    }

    if (!formData.email?.trim()) {
      errors.push('El email es obligatorio');
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        errors.push('El email no tiene un formato válido');
      }
    }

    if (!formData.cellphone?.trim()) {
      errors.push('El celular es obligatorio');
    }

    if (!formData.documentNumber?.trim()) {
      errors.push('El número de documento es obligatorio');
    }

    if (!formData.address?.street?.trim()) {
      errors.push('La dirección es obligatoria');
    }

    if (!formData.address?.city?.trim()) {
      errors.push('La ciudad es obligatoria');
    }

    return errors;
  };

  // Crear cliente
  const handleCreateClient = () => {
    // Validaciones mejoradas
    const errors = validateFields([
      () => validators.required(formData.firstName, 'Nombre'),
      () => validators.required(formData.lastName, 'Apellido'),
      () => validators.required(formData.email, 'Email'),
      () => validators.email(formData.email || ''),
      () => validators.required(formData.cellphone, 'Celular'),
      () => validators.required(formData.documentNumber, 'Número de documento'),
      () => validators.required(formData.address?.street, 'Dirección'),
      () => validators.required(formData.address?.city, 'Ciudad'),
    ]);

    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return;
    }

    // Verificar email único
    const emailExists = clients.some(c => c.email.toLowerCase() === formData.email?.toLowerCase());
    if (emailExists) {
      toast.error('Ya existe un cliente con este email');
      return;
    }

    // Verificar documento único
    const docExists = clients.some(c => c.documentNumber === formData.documentNumber);
    if (docExists) {
      toast.error('Ya existe un cliente con este número de documento');
      return;
    }

    const newClient: Client = {
      id: generateId(),
      firstName: formData.firstName!.trim(),
      lastName: formData.lastName!.trim(),
      email: formData.email!.trim().toLowerCase(),
      cellphone: formData.cellphone!.trim(),
      documentType: formData.documentType || 'CC',
      documentNumber: formData.documentNumber!.trim(),
      address: {
        street: formData.address?.street?.trim() || '',
        city: formData.address?.city?.trim() || '',
        state: formData.address?.state?.trim() || '',
        zipCode: formData.address?.zipCode?.trim() || ''
      },
      status: formData.status || 'Activo',
      registrationDate: getCurrentDate(),
      notes: formData.notes?.trim(),
      createdDate: getCurrentDate(),
      updatedDate: getCurrentDate()
    };

    setClients(prev => [...prev, newClient]);
    setCurrentView('list');
    clearForm();
    
    toast.success(
      `✅ Cliente "${newClient.firstName} ${newClient.lastName}" registrado exitosamente`,
      {
        description: `Email: ${newClient.email} | Documento: ${newClient.documentType} ${newClient.documentNumber}`,
        duration: 5000
      }
    );
  };

  // Actualizar cliente
  const handleUpdateClient = () => {
    if (!selectedClient) {
      toast.error('No hay un cliente seleccionado');
      return;
    }

    // Validaciones mejoradas
    const errors = validateFields([
      () => validators.required(formData.firstName, 'Nombre'),
      () => validators.required(formData.lastName, 'Apellido'),
      () => validators.required(formData.email, 'Email'),
      () => validators.email(formData.email || ''),
      () => validators.required(formData.cellphone, 'Celular'),
      () => validators.required(formData.documentNumber, 'Número de documento'),
      () => validators.required(formData.address?.street, 'Dirección'),
      () => validators.required(formData.address?.city, 'Ciudad'),
    ]);
    
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return;
    }

    // Verificar email único (excluyendo el cliente actual)
    const emailExists = clients.some(c => 
      c.id !== selectedClient.id && c.email.toLowerCase() === formData.email?.toLowerCase()
    );
    if (emailExists) {
      toast.error('Ya existe otro cliente con este email');
      return;
    }

    // Verificar documento único (excluyendo el cliente actual)
    const docExists = clients.some(c => 
      c.id !== selectedClient.id && c.documentNumber === formData.documentNumber
    );
    if (docExists) {
      toast.error('Ya existe otro cliente con este número de documento');
      return;
    }

    setClients(prev => prev.map(client => {
      if (client.id === selectedClient.id) {
        return {
          ...client,
          firstName: formData.firstName!.trim(),
          lastName: formData.lastName!.trim(),
          email: formData.email!.trim().toLowerCase(),
          cellphone: formData.cellphone!.trim(),
          documentType: formData.documentType || 'CC',
          documentNumber: formData.documentNumber!.trim(),
          address: {
            street: formData.address?.street?.trim() || '',
            city: formData.address?.city?.trim() || '',
            state: formData.address?.state?.trim() || '',
            zipCode: formData.address?.zipCode?.trim() || ''
          },
          status: formData.status || 'Activo',
          notes: formData.notes?.trim(),
          updatedDate: getCurrentDate()
        };
      }
      return client;
    }));

    setCurrentView('list');
    clearForm();
    
    toast.success(
      `✅ Cliente "${formData.firstName} ${formData.lastName}" actualizado exitosamente`,
      {
        description: 'Los cambios han sido guardados correctamente',
        duration: 5000
      }
    );
  };

  // Eliminar cliente
  const handleDeleteClient = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (!client) return;

    setClients(prev => prev.filter(c => c.id !== clientId));
    toast.success(`Cliente "${client.firstName} ${client.lastName}" eliminado`);
  };

  // Ver detalle del cliente
  const handleViewDetail = (client: Client) => {
    setSelectedClient(client);
    setDetailDialogOpen(true);
  };

  // Editar cliente
  const handleEditClient = (client: Client) => {
    setSelectedClient(client);
    setFormData({
      firstName: client.firstName,
      lastName: client.lastName,
      email: client.email,
      cellphone: client.cellphone,
      documentType: client.documentType,
      documentNumber: client.documentNumber,
      address: client.address,
      status: client.status,
      notes: client.notes
    });
    setCurrentView('edit');
  };

  // Obtener color del estado
  const getStatusColor = (status: string) => {
    const statusData = CLIENT_STATUS.find(s => s.value === status);
    return statusData?.color || 'bg-gray-100 text-gray-800';
  };

  // Obtener iniciales para avatar
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  // Vista de creación/edición
  if (currentView === 'create' || currentView === 'edit') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => { setCurrentView('list'); clearForm(); }}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>{currentView === 'create' ? 'Crear Nuevo Cliente' : 'Editar Cliente'}</h2>
            <p className="text-muted-foreground">Complete la información del cliente</p>
          </div>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Información del Cliente</CardTitle>
            <CardDescription>Los campos marcados con * son obligatorios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">Nombre *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="Ej: María"
                />
              </div>

              <div>
                <Label htmlFor="lastName">Apellido *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Ej: González"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="documentType">Tipo de Documento *</Label>
                <Select value={formData.documentType || 'CC'} onValueChange={(value: any) => setFormData(prev => ({ ...prev, documentType: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="documentNumber">Número de Documento *</Label>
                <Input
                  id="documentNumber"
                  value={formData.documentNumber || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, documentNumber: e.target.value }))}
                  placeholder="Ej: 1234567890"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="cliente@email.com"
              />
            </div>

            <div>
              <Label htmlFor="cellphone">Celular *</Label>
              <Input
                id="cellphone"
                value={formData.cellphone || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, cellphone: e.target.value }))}
                placeholder="+57 300 123 4567"
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label htmlFor="status">Estado del Cliente</Label>
                <p className="text-sm text-muted-foreground">
                  {formData.status === 'Activo' ? 'El cliente está activo' : 'El cliente está inactivo'}
                </p>
              </div>
              <Switch
                id="status"
                checked={formData.status === 'Activo'}
                onCheckedChange={(checked) => setFormData(prev => ({ 
                  ...prev, 
                  status: checked ? 'Activo' : 'Inactivo' 
                }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Dirección *</Label>
              <Input
                placeholder="Calle y número"
                value={formData.address?.street || ''}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  address: { 
                    street: e.target.value,
                    city: prev.address?.city || '',
                    state: prev.address?.state || '',
                    zipCode: prev.address?.zipCode || ''
                  } 
                }))}
              />
              <Input
                placeholder="Ciudad *"
                value={formData.address?.city || ''}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  address: { 
                    street: prev.address?.street || '',
                    city: e.target.value,
                    state: prev.address?.state || '',
                    zipCode: prev.address?.zipCode || ''
                  } 
                }))}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                onClick={currentView === 'create' ? handleCreateClient : handleUpdateClient} 
                className="flex-1"
              >
                {currentView === 'create' ? (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Cliente
                  </>
                ) : (
                  <>
                    <Edit className="h-4 w-4 mr-2" />
                    Actualizar Cliente
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={() => { setCurrentView('list'); clearForm(); }} className="flex-1">
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Vista principal - listado de clientes
  return (
    <div className="space-y-6">
      {/* Header con filtros */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div>
          <h2>Gestión de Clientes</h2>
          <p className="text-muted-foreground">
            Administra la base de datos de clientes y sus perfiles
          </p>
        </div>
        <Button onClick={() => setCurrentView('create')}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Cliente
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar clientes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                {CLIENT_STATUS.map(status => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={`${sortBy}-${sortOrder}`} onValueChange={(value) => {
              const [field, order] = value.split('-');
              setSortBy(field as any);
              setSortOrder(order as 'asc' | 'desc');
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">Nombre A-Z</SelectItem>
                <SelectItem value="name-desc">Nombre Z-A</SelectItem>
                <SelectItem value="registrationDate-desc">Más reciente</SelectItem>
                <SelectItem value="registrationDate-asc">Más antiguo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de clientes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Clientes ({filteredAndSortedClients.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedClients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={client.profilePhoto} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {getInitials(client.firstName, client.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{client.firstName} {client.lastName}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{client.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{client.cellphone}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={client.status === 'Activo'}
                          onCheckedChange={(checked) => {
                            const newStatus = checked ? 'Activo' : 'Inactivo';
                            setClients(prev => prev.map(c => 
                              c.id === client.id ? { ...c, status: newStatus } : c
                            ));
                            toast.success(`Cliente ${checked ? 'activado' : 'desactivado'}`);
                          }}
                        />
                        <span className="text-sm text-muted-foreground">
                          {client.status}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleViewDetail(client)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEditClient(client)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar cliente?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción no se puede deshacer. Se eliminará permanentemente a {client.firstName} {client.lastName} de la base de datos.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteClient(client.id)}>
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
          </div>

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

      {/* Modal de detalle del cliente */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalle del Cliente</DialogTitle>
            <DialogDescription>
              Información completa del cliente
            </DialogDescription>
          </DialogHeader>
          
          {selectedClient && (
            <div className="space-y-6">
              {/* Información básica con foto */}
              <div className="flex items-start gap-6 p-6 bg-muted/50 rounded-lg">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={selectedClient.profilePhoto} />
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                    {getInitials(selectedClient.firstName, selectedClient.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-2xl font-semibold">{selectedClient.firstName} {selectedClient.lastName}</h3>
                    <div className="flex items-center gap-3 mt-3">
                      <Switch
                        checked={selectedClient.status === 'Activo'}
                        onCheckedChange={(checked) => {
                          const newStatus = checked ? 'Activo' : 'Inactivo';
                          setClients(prev => prev.map(c => 
                            c.id === selectedClient.id ? { ...c, status: newStatus } : c
                          ));
                          setSelectedClient({ ...selectedClient, status: newStatus });
                          toast.success(`Cliente ${checked ? 'activado' : 'desactivado'}`);
                        }}
                      />
                      <span className="text-sm font-medium">
                        {selectedClient.status}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <IdCard className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Documento</p>
                        <p className="text-sm font-medium">{selectedClient.documentType} {selectedClient.documentNumber}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Registro</p>
                        <p className="text-sm font-medium">
                          {format(parseISO(selectedClient.registrationDate), 'dd/MM/yyyy', { locale: es })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Información de contacto */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{selectedClient.email}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Celular
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{selectedClient.cellphone}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Dirección */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Dirección
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">{selectedClient.address.street}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedClient.address.city}, {selectedClient.address.state} {selectedClient.address.zipCode}
                  </p>
                </CardContent>
              </Card>

              {/* Última compra */}
              {selectedClient.lastPurchase && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4" />
                      Última Compra
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">
                      {format(parseISO(selectedClient.lastPurchase), 'dd/MM/yyyy', { locale: es })}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Fechas del sistema */}
              <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                <div>
                  <span className="font-medium">Creado:</span> {format(parseISO(selectedClient.createdDate), 'dd/MM/yyyy HH:mm', { locale: es })}
                </div>
                <div>
                  <span className="font-medium">Actualizado:</span> {format(parseISO(selectedClient.updatedDate), 'dd/MM/yyyy HH:mm', { locale: es })}
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex gap-3 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    setDetailDialogOpen(false);
                    handleEditClient(selectedClient);
                  }}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Editar Cliente
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setDetailDialogOpen(false)}
                >
                  Cerrar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}