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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Calendar } from '../../../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../../components/ui/popover';
import { usePersistedState, STORAGE_KEYS, validators, validateFields, generateId, getCurrentDate } from '../../../shared/utils/storage';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Building2, 
  Globe, 
  MapPin, 
  Mail, 
  Phone, 
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  FileText,
  BarChart3,
  Download,
  Eye,
  Star,
  Users,
  CreditCard,
  Package
} from 'lucide-react';

// Definición de tipos
interface Provider {
  id: string;
  name: string;
  businessName: string;
  documentType: 'CC' | 'NIT' | 'CE' | 'Pasaporte' | 'RUC' | 'TIN';
  taxId: string;
  email: string;
  phone: string;
  address: string;
  type: 'Nacional' | 'Internacional' | 'Local' | 'Estratégico' | 'Ocasional';
  status: 'Activo' | 'Inactivo' | 'Suspendido' | 'Evaluación';
  categories: string[];
  isActive: boolean;
  rating: number;
  contractDate: string;
  lastOrder: string;
  totalOrders: number;
  totalAmount: number;
  contactPerson: string;
  website?: string;
  notes?: string;
}

// Producto comprado de ejemplo
interface PurchasedProduct {
  id: string;
  name: string;
  quantity: number;
  lastPurchaseDate: string;
}

// Tipos de proveedores
const PROVIDER_TYPES = [
  { value: 'Nacional', label: 'Nacional', color: 'bg-blue-100 text-blue-800' },
  { value: 'Internacional', label: 'Internacional', color: 'bg-purple-100 text-purple-800' },
  { value: 'Local', label: 'Local', color: 'bg-green-100 text-green-800' },
  { value: 'Estratégico', label: 'Estratégico', color: 'bg-red-100 text-red-800' },
  { value: 'Ocasional', label: 'Ocasional', color: 'bg-gray-100 text-gray-800' }
];

// Estados de proveedores
const PROVIDER_STATUS = [
  { value: 'Activo', label: 'Activo', color: 'bg-green-100 text-green-800' },
  { value: 'Inactivo', label: 'Inactivo', color: 'bg-gray-100 text-gray-800' },
  { value: 'Suspendido', label: 'Suspendido', color: 'bg-red-100 text-red-800' },
  { value: 'Evaluación', label: 'En Evaluación', color: 'bg-yellow-100 text-yellow-800' }
];

// Tipos de documento
const DOCUMENT_TYPES = [
  { value: 'CC', label: 'Cédula de Ciudadanía' },
  { value: 'NIT', label: 'NIT (Número de Identificación Tributaria)' },
  { value: 'CE', label: 'Cédula de Extranjería' },
  { value: 'Pasaporte', label: 'Pasaporte' },
  { value: 'RUC', label: 'RUC (Registro Único de Contribuyentes)' },
  { value: 'TIN', label: 'TIN (Tax Identification Number)' }
];

// Categorías de productos
const PRODUCT_CATEGORIES = [
  'Tés e Infusiones',
  'Aceites Esenciales', 
  'Hierbas Medicinales',
  'Suplementos',
  'Cosméticos Naturales',
  'Alimentos Orgánicos',
  'Aromerapia',
  'Medicina Alternativa'
];

// Productos comprados de ejemplo por proveedor
const SAMPLE_PURCHASES: Record<string, PurchasedProduct[]> = {
  '1': [
    { id: 'p1', name: 'Manzanilla Orgánica 50g', quantity: 150, lastPurchaseDate: '2024-01-18' },
    { id: 'p2', name: 'Té Verde Premium 100g', quantity: 200, lastPurchaseDate: '2024-01-15' },
    { id: 'p3', name: 'Hierbabuena Seca 30g', quantity: 80, lastPurchaseDate: '2024-01-10' },
    { id: 'p4', name: 'Lavanda Deshidratada 25g', quantity: 120, lastPurchaseDate: '2024-01-05' }
  ],
  '2': [
    { id: 'p5', name: 'Aceite Esencial de Lavanda 10ml', quantity: 50, lastPurchaseDate: '2024-01-15' },
    { id: 'p6', name: 'Aceite de Eucalipto 15ml', quantity: 75, lastPurchaseDate: '2024-01-12' },
    { id: 'p7', name: 'Aceite de Menta 10ml', quantity: 60, lastPurchaseDate: '2024-01-08' }
  ],
  '3': [
    { id: 'p8', name: 'Quinoa Orgánica 500g', quantity: 300, lastPurchaseDate: '2024-01-19' },
    { id: 'p9', name: 'Avena Integral 1kg', quantity: 250, lastPurchaseDate: '2024-01-16' },
    { id: 'p10', name: 'Almendras Naturales 250g', quantity: 180, lastPurchaseDate: '2024-01-14' },
    { id: 'p11', name: 'Miel de Abeja Orgánica 350g', quantity: 100, lastPurchaseDate: '2024-01-11' }
  ],
  '4': [
    { id: 'p12', name: 'Vitamina C 1000mg x 60 caps', quantity: 200, lastPurchaseDate: '2024-01-20' },
    { id: 'p13', name: 'Omega 3 x 90 softgels', quantity: 150, lastPurchaseDate: '2024-01-18' },
    { id: 'p14', name: 'Crema Facial Natural 50ml', quantity: 80, lastPurchaseDate: '2024-01-17' },
    { id: 'p15', name: 'Colágeno Hidrolizado 300g', quantity: 120, lastPurchaseDate: '2024-01-15' }
  ],
  '5': [
    { id: 'p16', name: 'Árnica Montana Extracto 30ml', quantity: 40, lastPurchaseDate: '2023-12-05' }
  ],
  '6': []
};

// Proveedores de ejemplo
const SAMPLE_PROVIDERS: Provider[] = [
  {
    id: '1',
    name: 'Hierbas Naturales S.A.',
    businessName: 'Hierbas Naturales Sociedad Anónima',
    documentType: 'NIT',
    taxId: 'HN-20123456789',
    email: 'contacto@hierbasnaturales.com',
    phone: '+1 (555) 100-1001',
    address: 'Av. Botanical 456, Ciudad Jardín, País Verde',
    type: 'Nacional',
    status: 'Activo',
    categories: ['Hierbas Medicinales', 'Tés e Infusiones'],
    isActive: true,
    rating: 4.8,
    contractDate: '2023-03-15',
    lastOrder: '2024-01-18',
    totalOrders: 45,
    totalAmount: 125000,
    contactPerson: 'María Fernández',
    website: 'https://hierbasnaturales.com',
    notes: 'Proveedor principal de hierbas medicinales. Excelente calidad y puntualidad.'
  },
  {
    id: '2',
    name: 'Essential Oils International',
    businessName: 'Essential Oils International Ltd.',
    documentType: 'TIN',
    taxId: 'EOI-98765432100',
    email: 'sales@essentialoils.int',
    phone: '+44 20 1234 5678',
    address: '123 Lavender Street, London, Reino Unido',
    type: 'Internacional',
    status: 'Activo',
    categories: ['Aceites Esenciales', 'Aromerapia'],
    isActive: true,
    rating: 4.6,
    contractDate: '2023-06-10',
    lastOrder: '2024-01-15',
    totalOrders: 28,
    totalAmount: 89500,
    contactPerson: 'James Wilson',
    website: 'https://essentialoils.int',
    notes: 'Aceites de alta pureza. Importación directa desde Europa.'
  },
  {
    id: '3',
    name: 'Orgánicos del Valle',
    businessName: 'Cooperativa Orgánicos del Valle',
    documentType: 'RUC',
    taxId: 'OV-55512345678',
    email: 'ventas@organicosvalle.com',
    phone: '+1 (555) 200-2002',
    address: 'Carretera Rural 25, Valle Verde',
    type: 'Local',
    status: 'Activo',
    categories: ['Alimentos Orgánicos', 'Suplementos'],
    isActive: true,
    rating: 4.9,
    contractDate: '2023-01-20',
    lastOrder: '2024-01-19',
    totalOrders: 67,
    totalAmount: 156000,
    contactPerson: 'Carlos Vega',
    website: 'https://organicosvalle.com',
    notes: 'Cooperativa local con productos certificados orgánicos.'
  },
  {
    id: '4',
    name: 'Natural Life Corp',
    businessName: 'Natural Life Corporation',
    documentType: 'NIT',
    taxId: 'NLC-33344455566',
    email: 'strategic@naturallife.com',
    phone: '+1 (555) 300-3003',
    address: '789 Wellness Blvd, Salud City',
    type: 'Estratégico',
    status: 'Activo',
    categories: ['Suplementos', 'Medicina Alternativa', 'Cosméticos Naturales'],
    isActive: true,
    rating: 4.7,
    contractDate: '2022-11-08',
    lastOrder: '2024-01-20',
    totalOrders: 89,
    totalAmount: 245000,
    contactPerson: 'Ana Ruiz',
    website: 'https://naturallife.com',
    notes: 'Socio estratégico con amplio catálogo y descuentos por volumen.'
  },
  {
    id: '5',
    name: 'Botánica Especializada',
    businessName: 'Botánica Especializada LTDA',
    documentType: 'NIT',
    taxId: 'BE-77788899900',
    email: 'info@botanicaesp.com',
    phone: '+1 (555) 400-4004',
    address: 'Calle de las Plantas 159, Botanical District',
    type: 'Ocasional',
    status: 'Inactivo',
    categories: ['Hierbas Medicinales'],
    isActive: false,
    rating: 4.2,
    contractDate: '2023-08-12',
    lastOrder: '2023-12-05',
    totalOrders: 12,
    totalAmount: 18500,
    contactPerson: 'Roberto Herrera',
    notes: 'Proveedor ocasional para productos especializados.'
  },
  {
    id: '6',
    name: 'Cosméticos Verdes',
    businessName: 'Cosméticos Verdes y Naturales S.L.',
    documentType: 'NIT',
    taxId: 'CVN-11122233344',
    email: 'comercial@cosmeticosverdes.com',
    phone: '+1 (555) 500-5005',
    address: 'Plaza Natural 88, Green Town',
    type: 'Nacional',
    status: 'Evaluación',
    categories: ['Cosméticos Naturales'],
    isActive: false,
    rating: 0,
    contractDate: '2024-01-10',
    lastOrder: 'Nunca',
    totalOrders: 0,
    totalAmount: 0,
    contactPerson: 'Laura Morales',
    website: 'https://cosmeticosverdes.com',
    notes: 'Proveedor en proceso de evaluación para línea de cosméticos.'
  }
];

const ITEMS_PER_PAGE = 5;

export function ProviderManagement() {
  const [providers, setProviders] = useState<Provider[]>(SAMPLE_PROVIDERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'edit' | 'detail' | 'reports'>('list');
  const [activeTab, setActiveTab] = useState('general');

  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    documentType: 'NIT' as Provider['documentType'],
    taxId: '',
    email: '',
    phone: '',
    address: '',
    type: 'Local' as Provider['type'],
    status: 'Evaluación' as Provider['status'],
    categories: [] as string[],
    isActive: true,
    contactPerson: '',
    website: '',
    notes: ''
  });

  // Estados para reportes
  const [reportType, setReportType] = useState('by-category');
  const [reportStartDate, setReportStartDate] = useState<Date | undefined>(new Date());
  const [reportEndDate, setReportEndDate] = useState<Date | undefined>(new Date());

  // Filtrar proveedores
  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.contactPerson.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || provider.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || provider.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || provider.categories.includes(categoryFilter);
    
    return matchesSearch && matchesType && matchesStatus && matchesCategory;
  });

  // Paginación
  const totalPages = Math.ceil(filteredProviders.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProviders = filteredProviders.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Limpiar formulario
  const clearForm = () => {
    setFormData({
      name: '',
      businessName: '',
      documentType: 'NIT',
      taxId: '',
      email: '',
      phone: '',
      address: '',
      type: 'Local',
      status: 'Evaluación',
      categories: [],
      isActive: true,
      contactPerson: '',
      website: '',
      notes: ''
    });
    setSelectedProvider(null);
  };

  // Crear proveedor
  const handleCreateProvider = () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.taxId.trim()) {
      toast.error('Nombre, email y número de documento son obligatorios');
      return;
    }

    const newProvider: Provider = {
      id: Date.now().toString(),
      name: formData.name,
      businessName: formData.businessName || formData.name,
      documentType: formData.documentType,
      taxId: formData.taxId,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      type: formData.type,
      status: formData.status,
      categories: formData.categories,
      isActive: formData.isActive,
      rating: 0,
      contractDate: new Date().toISOString().split('T')[0],
      lastOrder: 'Nunca',
      totalOrders: 0,
      totalAmount: 0,
      contactPerson: formData.contactPerson,
      website: formData.website,
      notes: formData.notes
    };

    setProviders(prev => [...prev, newProvider]);
    setCurrentView('list');
    clearForm();
    toast.success(`Proveedor "${newProvider.name}" creado exitosamente`);
  };

  // Actualizar proveedor
  const handleUpdateProvider = () => {
    if (!selectedProvider || !formData.name.trim() || !formData.email.trim() || !formData.taxId.trim()) {
      toast.error('Datos del proveedor incompletos - faltan campos obligatorios');
      return;
    }

    setProviders(prev => prev.map(provider => 
      provider.id === selectedProvider.id 
        ? {
            ...provider,
            name: formData.name,
            businessName: formData.businessName || formData.name,
            documentType: formData.documentType,
            taxId: formData.taxId,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            type: formData.type,
            status: formData.status,
            categories: formData.categories,
            isActive: formData.isActive,
            contactPerson: formData.contactPerson,
            website: formData.website,
            notes: formData.notes
          }
        : provider
    ));

    setCurrentView('list');
    clearForm();
    toast.success(`Proveedor "${formData.name}" actualizado exitosamente`);
  };

  // Cambiar estado del proveedor
  const handleToggleProviderStatus = (providerId: string) => {
    setProviders(prev => prev.map(provider => 
      provider.id === providerId 
        ? { ...provider, isActive: !provider.isActive }
        : provider
    ));

    const provider = providers.find(p => p.id === providerId);
    if (provider) {
      toast.success(`Proveedor "${provider.name}" ${provider.isActive ? 'desactivado' : 'activado'}`);
    }
  };

  // Eliminar proveedor
  const handleDeleteProvider = (providerId: string) => {
    const provider = providers.find(p => p.id === providerId);
    setProviders(prev => prev.filter(provider => provider.id !== providerId));
    toast.success(`Proveedor "${provider?.name}" eliminado exitosamente`);
  };

  // Abrir modal de edición
  const openEditModal = (provider: Provider) => {
    setSelectedProvider(provider);
    setFormData({
      name: provider.name,
      businessName: provider.businessName,
      documentType: provider.documentType,
      taxId: provider.taxId,
      email: provider.email,
      phone: provider.phone,
      address: provider.address,
      type: provider.type,
      status: provider.status,
      categories: provider.categories,
      isActive: provider.isActive,
      contactPerson: provider.contactPerson,
      website: provider.website || '',
      notes: provider.notes || ''
    });
    setCurrentView('edit');
  };

  // Obtener color del tipo
  const getTypeColor = (type: string) => {
    const typeData = PROVIDER_TYPES.find(t => t.value === type);
    return typeData?.color || 'bg-gray-100 text-gray-800';
  };

  // Obtener color del estado
  const getStatusColor = (status: string) => {
    const statusData = PROVIDER_STATUS.find(s => s.value === status);
    return statusData?.color || 'bg-gray-100 text-gray-800';
  };

  // Generar reporte
  const handleGenerateReport = () => {
    toast.success(`Reporte ${reportType} generado exitosamente`);
    // Aquí se implementaría la lógica real de generación de reportes
  };

  // Toggle categoría en formulario
  const toggleCategory = (category: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  // Vista de detalle del proveedor
  if (currentView === 'detail' && selectedProvider) {
    const purchasedProducts = SAMPLE_PURCHASES[selectedProvider.id] || [];
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => {
            setCurrentView('list');
            setSelectedProvider(null);
          }}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Detalle del Proveedor</h2>
            <p className="text-muted-foreground">Información completa del proveedor</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Información principal */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                {selectedProvider.name}
              </CardTitle>
              <CardDescription>{selectedProvider.businessName}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Tipo de Documento</Label>
                  <p className="font-medium">{selectedProvider.documentType}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Número de Documento</Label>
                  <p className="font-medium">{selectedProvider.taxId}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {selectedProvider.email}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Celular</Label>
                  <p className="font-medium flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {selectedProvider.phone}
                  </p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Dirección</Label>
                  <p className="font-medium flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {selectedProvider.address}
                  </p>
                </div>
                {selectedProvider.website && (
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Sitio Web</Label>
                    <p className="font-medium flex items-center gap-1">
                      <Globe className="h-4 w-4" />
                      <a href={selectedProvider.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {selectedProvider.website}
                      </a>
                    </p>
                  </div>
                )}
                <div>
                  <Label className="text-muted-foreground">Persona de Contacto</Label>
                  <p className="font-medium flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {selectedProvider.contactPerson}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Tipo</Label>
                  <Badge className={getTypeColor(selectedProvider.type)}>
                    {selectedProvider.type}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Estado</Label>
                  <Badge className={getStatusColor(selectedProvider.status)}>
                    {selectedProvider.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Estado Activo</Label>
                  <p className="font-medium">
                    <Badge variant={selectedProvider.isActive ? "default" : "secondary"}>
                      {selectedProvider.isActive ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </p>
                </div>
              </div>

              {selectedProvider.categories.length > 0 && (
                <div>
                  <Label className="text-muted-foreground">Categorías de Productos</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedProvider.categories.map((category, index) => (
                      <Badge key={index} variant="outline">{category}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedProvider.notes && (
                <div>
                  <Label className="text-muted-foreground">Notas y Observaciones</Label>
                  <p className="text-sm mt-1 p-3 bg-gray-50 rounded-md">{selectedProvider.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Estadísticas */}
          <Card>
            <CardHeader>
              <CardTitle>Estadísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Fecha de Contrato</Label>
                <p className="font-medium">{selectedProvider.contractDate}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Última Orden</Label>
                <p className="font-medium">{selectedProvider.lastOrder}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Total de Órdenes</Label>
                <p className="font-medium">{selectedProvider.totalOrders}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Monto Total</Label>
                <p className="font-medium">${selectedProvider.totalAmount.toLocaleString()}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Valoración</Label>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="font-medium">{selectedProvider.rating}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Productos comprados */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Productos Comprados a este Proveedor
            </CardTitle>
            <CardDescription>
              Historial de productos adquiridos
            </CardDescription>
          </CardHeader>
          <CardContent>
            {purchasedProducts.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre del Producto</TableHead>
                    <TableHead className="text-center">Cantidad Total</TableHead>
                    <TableHead className="text-right">Fecha de Última Compra</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchasedProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="font-medium">{product.name}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{product.quantity} unidades</Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {format(new Date(product.lastPurchaseDate), 'dd/MM/yyyy', { locale: es })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No hay productos comprados a este proveedor aún</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Vista de reportes
  if (currentView === 'reports') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Reportes de Proveedores</h2>
            <p className="text-muted-foreground">Genere reportes detallados sobre proveedores</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Generar Reportes</CardTitle>
              <CardDescription>Seleccione el tipo de reporte y filtros</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Tipo de Reporte</Label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="by-category">Por Categoría de Producto</SelectItem>
                    <SelectItem value="by-status">Por Estado del Proveedor</SelectItem>
                    <SelectItem value="by-type">Por Tipo de Proveedor</SelectItem>
                    <SelectItem value="by-date">Por Rango de Fechas</SelectItem>
                    <SelectItem value="performance">Rendimiento de Proveedores</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Fecha Inicio</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {reportStartDate ? format(reportStartDate, 'dd/MM/yyyy', { locale: es }) : 'Seleccionar'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={reportStartDate}
                        onSelect={setReportStartDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label>Fecha Fin</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {reportEndDate ? format(reportEndDate, 'dd/MM/yyyy', { locale: es }) : 'Seleccionar'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={reportEndDate}
                        onSelect={setReportEndDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <Button onClick={handleGenerateReport} className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Generar y Descargar Reporte
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Vista Previa del Reporte</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-primary/5 rounded-lg">
                    <div className="text-2xl font-semibold text-primary">{providers.length}</div>
                    <div className="text-sm text-muted-foreground">Total Proveedores</div>
                  </div>
                  <div className="text-center p-4 bg-green-100 rounded-lg">
                    <div className="text-2xl font-semibold text-green-700">
                      {providers.filter(p => p.status === 'Activo').length}
                    </div>
                    <div className="text-sm text-muted-foreground">Activos</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Distribución por Tipo</h4>
                  <div className="space-y-2">
                    {PROVIDER_TYPES.map(type => {
                      const count = providers.filter(p => p.type === type.value).length;
                      return (
                        <div key={type.value} className="flex justify-between">
                          <Badge className={type.color}>{type.label}</Badge>
                          <span className="text-sm">{count} proveedores</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Vista de creación/edición
  if (currentView === 'create' || currentView === 'edit') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>{currentView === 'create' ? 'Registrar Nuevo Proveedor' : 'Editar Proveedor'}</h2>
            <p className="text-muted-foreground">Complete la información del proveedor</p>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Nombre del Proveedor *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ej: Hierbas Naturales S.A."
                  />
                </div>
                <div>
                  <Label htmlFor="businessName">Nombre Comercial</Label>
                  <Input
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) => setFormData(prev => ({ ...prev, businessName: e.target.value }))}
                    placeholder="Nombre oficial de la empresa"
                  />
                </div>
                <div>
                  <Label htmlFor="documentType">Tipo de Documento *</Label>
                  <Select value={formData.documentType} onValueChange={(value: Provider['documentType']) => setFormData(prev => ({ ...prev, documentType: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar tipo de documento" />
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
                  <p className="text-xs text-muted-foreground mt-1">
                    Seleccione el tipo de documento de identificación
                  </p>
                </div>
                <div>
                  <Label htmlFor="taxId">Número de Documento *</Label>
                  <Input
                    id="taxId"
                    value={formData.taxId}
                    onChange={(e) => setFormData(prev => ({ ...prev, taxId: e.target.value }))}
                    placeholder="Ej: HN-20123456789"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="contacto@proveedor.com"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Número de Celular</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+57 300 123 4567"
                  />
                </div>
                <div>
                  <Label htmlFor="website">Sitio Web</Label>
                  <Input
                    id="website"
                    value={formData.website}
                    onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                    placeholder="https://proveedor.com"
                  />
                </div>
                <div>
                  <Label htmlFor="type">Tipo de Proveedor *</Label>
                  <Select value={formData.type} onValueChange={(value: Provider['type']) => setFormData(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROVIDER_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Clasifica el alcance geográfico y estratégico
                  </p>
                </div>
                <div>
                  <Label htmlFor="status">Estado *</Label>
                  <Select value={formData.status} onValueChange={(value: Provider['status']) => setFormData(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROVIDER_STATUS.map(status => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="contactPerson">Persona de Contacto</Label>
                  <Input
                    id="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactPerson: e.target.value }))}
                    placeholder="Nombre del contacto principal"
                  />
                </div>
              </div>
              
              <div className="max-w-xs">
                <Label htmlFor="address">Dirección</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Dirección completa del proveedor"
                  className="w-full max-w-xs"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="isActive">Proveedor activo</Label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setCurrentView('list')}>
                Cancelar
              </Button>
              <Button 
                onClick={currentView === 'create' ? handleCreateProvider : handleUpdateProvider}
              >
                {currentView === 'create' ? 'Crear Proveedor' : 'Actualizar Proveedor'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Vista principal - listado de proveedores
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Gestión de Proveedores
          </h2>
          <p className="text-muted-foreground">
            Administra la información de tus proveedores ({filteredProviders.length} proveedores)
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button onClick={() => setCurrentView('create')}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Proveedor
          </Button>
          <Button variant="outline" onClick={() => setCurrentView('reports')}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Reportes
          </Button>
        </div>
      </div>

      {/* Controles de búsqueda y filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, razón social o contacto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  {PROVIDER_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  {PROVIDER_STATUS.map(status => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las categorías</SelectItem>
                  {PRODUCT_CATEGORIES.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de proveedores */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Proveedores</CardTitle>
          <CardDescription>
            Mostrando {paginatedProviders.length} de {filteredProviders.length} proveedores
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Proveedor</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProviders.map((provider) => (
                <TableRow key={provider.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{provider.name}</div>
                      <div className="text-sm text-muted-foreground">{provider.businessName}</div>
                      <div className="text-xs text-muted-foreground">
                        {provider.documentType}: {provider.taxId}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Users className="h-3 w-3" />
                        {provider.contactPerson}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        {provider.email}
                      </div>
                      {provider.phone && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {provider.phone}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(provider.status)}>
                        {provider.status}
                      </Badge>
                      <Switch
                        checked={provider.isActive}
                        onCheckedChange={() => handleToggleProviderStatus(provider.id)}
                        size="sm"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedProvider(provider);
                          setCurrentView('detail');
                        }}
                        title="Ver detalle"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditModal(provider)}
                        title="Editar proveedor"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            title="Eliminar proveedor"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar proveedor?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. Se eliminará permanentemente
                              el proveedor "{provider.name}" y todos sus datos asociados.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteProvider(provider.id)}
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
    </div>
  );
}