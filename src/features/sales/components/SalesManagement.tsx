import React, { useState, useMemo } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../../components/ui/alert-dialog';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { usePersistedState, STORAGE_KEYS } from '../../../shared/utils/storage';
import { 
  DollarSign, 
  Search, 
  Eye,
  ChevronLeft,
  ChevronRight,
  Package,
  User,
  CreditCard,
  CheckCircle,
  XCircle,
  ArrowRight,
  MapPin,
  FileText,
  Store,
  Globe,
  ClipboardList,
  Download,
  Ban,
  Plus,
  Trash2,
  ShoppingCart
} from 'lucide-react';

interface SaleItem {
  id: string;
  productId: string;
  productName: string;
  category: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface Sale {
  id: string;
  saleNumber: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  saleDate: string;
  pickupDate?: string;
  status: 'Entregado' | 'Cancelado' | 'Anulado';
  saleType: 'En tienda' | 'En línea' | 'Por pedido';
  paymentMethod: 'Efectivo' | 'Tarjeta' | 'Transferencia';
  paymentStatus: 'Pagado' | 'Reembolsado';
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  items: SaleItem[];
  pickupLocation: 'Tienda Principal';
  notes?: string;
  createdBy: string;
  createdDate: string;
  updatedDate: string;
  cancelReason?: string;
  refundAmount?: number;
}

// Datos de ejemplo de ventas completadas
const SAMPLE_SALES: Sale[] = [
  {
    id: '1',
    saleNumber: 'VTA-001',
    clientId: '1',
    clientName: 'María González',
    clientEmail: 'maria.gonzalez@email.com',
    clientPhone: '+1-555-0101',
    saleDate: '2024-01-15',
    pickupDate: '2024-01-20',
    status: 'Entregado',
    saleType: 'En línea',
    paymentMethod: 'Tarjeta',
    paymentStatus: 'Pagado',
    subtotal: 150.00,
    tax: 15.00,
    discount: 10.00,
    total: 155.00,
    items: [
      {
        id: '1',
        productId: '1',
        productName: 'Té Verde Orgánico',
        category: 'Tés e Infusiones',
        price: 25.00,
        quantity: 3,
        subtotal: 75.00
      },
      {
        id: '2',
        productId: '2',
        productName: 'Aceites Esenciales Lavanda',
        category: 'Aceites Esenciales',
        price: 35.00,
        quantity: 2,
        subtotal: 70.00
      }
    ],
    pickupLocation: 'Tienda Principal',
    notes: 'Entregado en la mañana',
    createdBy: 'Ana López',
    createdDate: '2024-01-15',
    updatedDate: '2024-01-20'
  },
  {
    id: '5',
    saleNumber: 'VTA-002',
    clientId: '5',
    clientName: 'Laura Martínez',
    clientEmail: 'laura.martinez@email.com',
    clientPhone: '+1-555-0105',
    saleDate: '2024-01-10',
    pickupDate: '2024-01-12',
    status: 'Entregado',
    saleType: 'En tienda',
    paymentMethod: 'Efectivo',
    paymentStatus: 'Pagado',
    subtotal: 85.00,
    tax: 8.50,
    discount: 0,
    total: 93.50,
    items: [
      {
        id: '8',
        productId: '3',
        productName: 'Hierba de San Juan',
        category: 'Hierbas Medicinales',
        price: 18.50,
        quantity: 3,
        subtotal: 55.50
      },
      {
        id: '9',
        productId: '1',
        productName: 'Té Verde Orgánico',
        category: 'Tés e Infusiones',
        price: 25.00,
        quantity: 1,
        subtotal: 25.00
      }
    ],
    pickupLocation: 'Tienda Principal',
    createdBy: 'Pedro Ruiz',
    createdDate: '2024-01-10',
    updatedDate: '2024-01-12'
  },
  {
    id: '6',
    saleNumber: 'VTA-003',
    clientId: '6',
    clientName: 'Diego Fernández',
    clientEmail: 'diego.fernandez@email.com',
    clientPhone: '+1-555-0106',
    saleDate: '2024-01-08',
    pickupDate: '2024-01-09',
    status: 'Entregado',
    saleType: 'Por pedido',
    paymentMethod: 'Transferencia',
    paymentStatus: 'Pagado',
    subtotal: 126.00,
    tax: 12.60,
    discount: 5.00,
    total: 133.60,
    items: [
      {
        id: '10',
        productId: '4',
        productName: 'Suplementos Naturales Mix',
        category: 'Suplementos',
        price: 42.00,
        quantity: 3,
        subtotal: 126.00
      }
    ],
    pickupLocation: 'Tienda Principal',
    notes: 'Cliente frecuente - descuento aplicado',
    createdBy: 'María Santos',
    createdDate: '2024-01-08',
    updatedDate: '2024-01-09'
  },
  {
    id: '7',
    saleNumber: 'VTA-004',
    clientId: '7',
    clientName: 'Patricia Ramírez',
    clientEmail: 'patricia.ramirez@email.com',
    clientPhone: '+1-555-0107',
    saleDate: '2024-01-05',
    status: 'Anulado',
    saleType: 'En línea',
    paymentMethod: 'Tarjeta',
    paymentStatus: 'Reembolsado',
    subtotal: 70.00,
    tax: 7.00,
    discount: 0,
    total: 77.00,
    items: [
      {
        id: '11',
        productId: '2',
        productName: 'Aceites Esenciales Lavanda',
        category: 'Aceites Esenciales',
        price: 35.00,
        quantity: 2,
        subtotal: 70.00
      }
    ],
    pickupLocation: 'Tienda Principal',
    cancelReason: 'Cliente solicitó cancelación - productos defectuosos',
    refundAmount: 77.00,
    createdBy: 'Luis García',
    createdDate: '2024-01-05',
    updatedDate: '2024-01-06'
  }
];

const SALE_STATUS = [
  { value: 'Entregado', label: 'Entregado', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  { value: 'Cancelado', label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: XCircle },
  { value: 'Anulado', label: 'Anulado', color: 'bg-gray-100 text-gray-800', icon: XCircle }
];

const SALE_TYPES = [
  { value: 'En tienda', label: 'En tienda', icon: Store, color: 'bg-blue-100 text-blue-800' },
  { value: 'En línea', label: 'En línea', icon: Globe, color: 'bg-purple-100 text-purple-800' },
  { value: 'Por pedido', label: 'Por pedido', icon: ClipboardList, color: 'bg-orange-100 text-orange-800' }
];

const PAYMENT_METHODS = [
  { value: 'Efectivo', label: 'Efectivo', icon: DollarSign },
  { value: 'Tarjeta', label: 'Tarjeta', icon: CreditCard },
  { value: 'Transferencia', label: 'Transferencia', icon: ArrowRight }
];

const ITEMS_PER_PAGE = 5;

// Datos de muestra de productos
const SAMPLE_PRODUCTS = [
  { id: '1', name: 'Té Verde Orgánico Premium', price: 25.00, category: 'Tés e Infusiones', stock: 45, status: 'Activo' },
  { id: '2', name: 'Aceite Esencial de Lavanda', price: 35.00, category: 'Aceites Esenciales', stock: 32, status: 'Activo' },
  { id: '3', name: 'Cúrcuma en Polvo Orgánica', price: 18.50, category: 'Hierbas Medicinales', stock: 28, status: 'Activo' },
  { id: '4', name: 'Complejo Vitamínico Natural', price: 42.00, category: 'Suplementos', stock: 32, status: 'Activo' },
  { id: '5', name: 'Miel Orgánica Premium', price: 28.00, category: 'Endulzantes', stock: 40, status: 'Activo' }
];

// Datos de muestra de clientes
const SAMPLE_CLIENTS = [
  { id: '1', firstName: 'María', lastName: 'González', email: 'maria.gonzalez@email.com', cellphone: '+57 300 123 4567', status: 'Activo' },
  { id: '2', firstName: 'Carlos', lastName: 'Mendoza', email: 'carlos.mendoza@email.com', cellphone: '+57 301 234 5678', status: 'Activo' },
  { id: '3', firstName: 'Ana', lastName: 'López', email: 'ana.lopez@email.com', cellphone: '+57 302 345 6789', status: 'Activo' },
  { id: '4', firstName: 'Roberto', lastName: 'Silva', email: 'roberto.silva@email.com', cellphone: '+57 303 456 7890', status: 'Activo' },
  { id: '5', firstName: 'Laura', lastName: 'Martínez', email: 'laura.martinez@email.com', cellphone: '+57 304 567 8901', status: 'Activo' }
];

export function SalesManagement() {
  const [sales, setSales] = usePersistedState<Sale[]>(
    STORAGE_KEYS.SALES,
    SAMPLE_SALES
  );
  
  // Cargar productos y clientes con datos de muestra por defecto
  const [products] = usePersistedState<any[]>(STORAGE_KEYS.PRODUCTS, SAMPLE_PRODUCTS);
  const [clients] = usePersistedState<any[]>(STORAGE_KEYS.CLIENTS, SAMPLE_CLIENTS);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [saleTypeFilter, setSaleTypeFilter] = useState('all');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'saleDate' | 'saleNumber' | 'clientName' | 'total' | 'status'>('saleDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'detail' | 'create'>('list');
  
  // Estados para crear venta
  const [formData, setFormData] = useState({
    clientId: '',
    saleType: 'En tienda' as Sale['saleType'],
    paymentMethod: 'Efectivo' as Sale['paymentMethod'],
    notes: '',
    discount: 0
  });
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Filtrar y ordenar ventas
  const filteredAndSortedSales = useMemo(() => {
    let filtered = sales.filter(sale => {
      const matchesSearch = sale.saleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           sale.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           sale.clientEmail.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || sale.status === statusFilter;
      const matchesSaleType = saleTypeFilter === 'all' || sale.saleType === saleTypeFilter;
      const matchesPaymentMethod = paymentMethodFilter === 'all' || sale.paymentMethod === paymentMethodFilter;
      
      return matchesSearch && matchesStatus && matchesSaleType && matchesPaymentMethod;
    });

    // Ordenamiento
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'saleDate':
          aValue = new Date(a.saleDate);
          bValue = new Date(b.saleDate);
          break;
        case 'saleNumber':
          aValue = a.saleNumber.toLowerCase();
          bValue = b.saleNumber.toLowerCase();
          break;
        case 'clientName':
          aValue = a.clientName.toLowerCase();
          bValue = b.clientName.toLowerCase();
          break;
        case 'total':
          aValue = a.total;
          bValue = b.total;
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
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
  }, [sales, searchTerm, statusFilter, saleTypeFilter, paymentMethodFilter, sortBy, sortOrder]);

  // Paginación
  const totalPages = Math.ceil(filteredAndSortedSales.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedSales = filteredAndSortedSales.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Anular venta
  const handleCancelSale = (saleId: string, reason: string) => {
    setSales(prev => prev.map(sale => {
      if (sale.id === saleId) {
        return {
          ...sale,
          status: 'Anulado' as Sale['status'],
          cancelReason: reason,
          refundAmount: sale.total,
          paymentStatus: 'Reembolsado' as Sale['paymentStatus'],
          updatedDate: new Date().toISOString().split('T')[0]
        };
      }
      return sale;
    }));

    const sale = sales.find(s => s.id === saleId);
    toast.success(`Venta ${sale?.saleNumber} anulada exitosamente`);
    setCurrentView('list');
  };

  // Agregar producto al carrito
  const handleAddProduct = () => {
    if (!selectedProductId || quantity <= 0) {
      toast.error('Seleccione un producto y cantidad válida');
      return;
    }

    const product = products.find(p => p.id === selectedProductId);
    if (!product) {
      toast.error('Producto no encontrado');
      return;
    }

    if (product.stock < quantity) {
      toast.error(`Stock insuficiente. Disponible: ${product.stock}`);
      return;
    }

    const existingItem = saleItems.find(item => item.productId === selectedProductId);
    
    if (existingItem) {
      setSaleItems(prev => prev.map(item =>
        item.productId === selectedProductId
          ? {
              ...item,
              quantity: item.quantity + quantity,
              subtotal: (item.quantity + quantity) * item.price
            }
          : item
      ));
      toast.success('Cantidad actualizada');
    } else {
      const newItem: SaleItem = {
        id: Date.now().toString(),
        productId: product.id,
        productName: product.name,
        category: product.category,
        price: product.price,
        quantity: quantity,
        subtotal: product.price * quantity
      };
      setSaleItems(prev => [...prev, newItem]);
      toast.success('Producto agregado');
    }

    setSelectedProductId('');
    setQuantity(1);
  };

  // Eliminar producto del carrito
  const handleRemoveItem = (itemId: string) => {
    setSaleItems(prev => prev.filter(item => item.id !== itemId));
    toast.success('Producto eliminado del carrito');
  };

  // Calcular totales
  const calculateTotals = () => {
    const subtotal = saleItems.reduce((sum, item) => sum + item.subtotal, 0);
    const discount = formData.discount || 0;
    const tax = subtotal * 0.1; // 10% de impuesto
    const total = subtotal + tax - discount;
    
    return { subtotal, tax, discount, total };
  };

  // Crear venta
  const handleCreateSale = () => {
    if (!formData.clientId) {
      toast.error('Seleccione un cliente');
      return;
    }

    if (saleItems.length === 0) {
      toast.error('Agregue al menos un producto');
      return;
    }

    const client = clients.find(c => c.id === formData.clientId);
    if (!client) {
      toast.error('Cliente no encontrado');
      return;
    }

    const totals = calculateTotals();
    const saleNumber = `VTA-${String(sales.length + 1).padStart(3, '0')}`;
    const today = new Date().toISOString().split('T')[0];

    const newSale: Sale = {
      id: Date.now().toString(),
      saleNumber,
      clientId: client.id,
      clientName: `${client.firstName} ${client.lastName}`,
      clientEmail: client.email,
      clientPhone: client.cellphone,
      saleDate: today,
      status: 'Entregado',
      saleType: formData.saleType,
      paymentMethod: formData.paymentMethod,
      paymentStatus: 'Pagado',
      subtotal: totals.subtotal,
      tax: totals.tax,
      discount: totals.discount,
      total: totals.total,
      items: saleItems,
      pickupLocation: 'Tienda Principal',
      notes: formData.notes,
      createdBy: 'Administrador',
      createdDate: today,
      updatedDate: today
    };

    setSales(prev => [newSale, ...prev]);
    
    toast.success(`Venta ${saleNumber} registrada exitosamente`);
    
    // Limpiar formulario
    setFormData({
      clientId: '',
      saleType: 'En tienda',
      paymentMethod: 'Efectivo',
      notes: '',
      discount: 0
    });
    setSaleItems([]);
    setCurrentView('list');
  };

  // Limpiar formulario
  const clearForm = () => {
    setFormData({
      clientId: '',
      saleType: 'En tienda',
      paymentMethod: 'Efectivo',
      notes: '',
      discount: 0
    });
    setSaleItems([]);
    setSelectedProductId('');
    setQuantity(1);
  };

  // Obtener color del estado
  const getStatusColor = (status: string) => {
    const statusData = SALE_STATUS.find(s => s.value === status);
    return statusData?.color || 'bg-gray-100 text-gray-800';
  };

  // Obtener color del tipo de venta
  const getSaleTypeColor = (saleType: string) => {
    const typeData = SALE_TYPES.find(t => t.value === saleType);
    return typeData?.color || 'bg-gray-100 text-gray-800';
  };

  // Obtener icono del tipo de venta
  const getSaleTypeIcon = (saleType: string) => {
    const typeData = SALE_TYPES.find(t => t.value === saleType);
    return typeData?.icon || Store;
  };

  // Ver detalles de la venta
  const viewSaleDetails = (sale: Sale) => {
    setSelectedSale(sale);
    setCurrentView('detail');
  };

  // Vista de creación de venta
  if (currentView === 'create') {
    const totals = calculateTotals();
    const activeProducts = products.filter(p => p.status === 'Activo' && p.stock > 0);
    const activeClients = clients.filter(c => c.status === 'Activo');

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => { clearForm(); setCurrentView('list'); }}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Registrar Nueva Venta</h2>
            <p className="text-muted-foreground">Complete la información de la venta</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulario principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Información del cliente */}
            <Card>
              <CardHeader>
                <CardTitle>Información del Cliente</CardTitle>
                <CardDescription>Seleccione el cliente y tipo de venta</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="clientId">Cliente *</Label>
                  <Select value={formData.clientId} onValueChange={(value) => setFormData(prev => ({ ...prev, clientId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeClients.map(client => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.firstName} {client.lastName} - {client.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="saleType">Tipo de Venta *</Label>
                    <Select value={formData.saleType} onValueChange={(value: Sale['saleType']) => setFormData(prev => ({ ...prev, saleType: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SALE_TYPES.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="paymentMethod">Método de Pago *</Label>
                    <Select value={formData.paymentMethod} onValueChange={(value: Sale['paymentMethod']) => setFormData(prev => ({ ...prev, paymentMethod: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_METHODS.map(method => (
                          <SelectItem key={method.value} value={method.value}>
                            {method.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">Notas (Opcional)</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Observaciones adicionales..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Agregar productos */}
            <Card>
              <CardHeader>
                <CardTitle>Agregar Productos</CardTitle>
                <CardDescription>Seleccione productos y cantidades</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="product">Producto</Label>
                    <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar producto" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeProducts.map(product => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.name} - ${product.price.toFixed(2)} (Stock: {product.stock})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="quantity">Cantidad</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    />
                  </div>
                </div>

                <Button onClick={handleAddProduct} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Producto
                </Button>

                {/* Lista de productos agregados */}
                {saleItems.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-medium mb-3">Productos Agregados ({saleItems.length})</h4>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Producto</TableHead>
                            <TableHead className="text-center">Cant.</TableHead>
                            <TableHead className="text-right">Precio</TableHead>
                            <TableHead className="text-right">Subtotal</TableHead>
                            <TableHead className="text-center">Acción</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {saleItems.map(item => (
                            <TableRow key={item.id}>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{item.productName}</div>
                                  <div className="text-sm text-muted-foreground">{item.category}</div>
                                </div>
                              </TableCell>
                              <TableCell className="text-center">{item.quantity}</TableCell>
                              <TableCell className="text-right">${item.price.toFixed(2)}</TableCell>
                              <TableCell className="text-right font-medium">${item.subtotal.toFixed(2)}</TableCell>
                              <TableCell className="text-center">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveItem(item.id)}
                                  className="h-8 w-8 p-0 text-destructive"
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
          </div>

          {/* Resumen de la venta */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Resumen de Venta
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span>${totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Impuesto (10%):</span>
                    <span>${totals.tax.toFixed(2)}</span>
                  </div>
                  
                  <div className="pt-2">
                    <Label htmlFor="discount">Descuento</Label>
                    <Input
                      id="discount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.discount}
                      onChange={(e) => setFormData(prev => ({ ...prev, discount: parseFloat(e.target.value) || 0 }))}
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Descuento:</span>
                    <span className="text-red-600">-${totals.discount.toFixed(2)}</span>
                  </div>
                  
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="font-semibold">Total:</span>
                      <span className="font-semibold text-lg">${totals.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 space-y-2">
                  <Button 
                    onClick={handleCreateSale} 
                    className="w-full"
                    disabled={!formData.clientId || saleItems.length === 0}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Registrar Venta
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => { clearForm(); setCurrentView('list'); }}
                    className="w-full"
                  >
                    Cancelar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Vista de detalles de la venta
  if (currentView === 'detail' && selectedSale) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Detalle de la Venta {selectedSale.saleNumber}</h2>
            <p className="text-muted-foreground">Información completa de la venta</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Información del Cliente */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="font-medium">{selectedSale.clientName}</div>
                <div className="text-sm text-muted-foreground">{selectedSale.clientEmail}</div>
                <div className="text-sm text-muted-foreground">{selectedSale.clientPhone}</div>
              </div>
            </CardContent>
          </Card>

          {/* Información de la Venta */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Venta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Estado:</span>
                <Badge className={getStatusColor(selectedSale.status)}>
                  {selectedSale.status}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Tipo de Venta:</span>
                <Badge className={getSaleTypeColor(selectedSale.saleType)}>
                  {selectedSale.saleType}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Fecha:</span>
                <span className="text-sm">{format(parseISO(selectedSale.saleDate), 'dd/MM/yyyy', { locale: es })}</span>
              </div>
              {selectedSale.pickupDate && (
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Entregado:</span>
                  <span className="text-sm">{format(parseISO(selectedSale.pickupDate), 'dd/MM/yyyy', { locale: es })}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-sm font-medium">Método de Pago:</span>
                <div className="flex items-center gap-1">
                  {selectedSale.paymentMethod === 'Efectivo' && <DollarSign className="h-3 w-3" />}
                  {selectedSale.paymentMethod === 'Tarjeta' && <CreditCard className="h-3 w-3" />}
                  {selectedSale.paymentMethod === 'Transferencia' && <ArrowRight className="h-3 w-3" />}
                  <span className="text-sm">{selectedSale.paymentMethod}</span>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Estado de Pago:</span>
                <Badge variant={selectedSale.paymentStatus === 'Pagado' ? 'default' : 'destructive'}>
                  {selectedSale.paymentStatus}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Información de Entrega */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Entrega
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="font-medium text-sm">{selectedSale.pickupLocation}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Horario: Lunes a Viernes 8:00 AM - 6:00 PM, Sábados 8:00 AM - 2:00 PM
                </div>
              </div>
              {selectedSale.notes && (
                <div>
                  <div className="font-medium text-sm">Notas:</div>
                  <div className="text-sm text-muted-foreground">{selectedSale.notes}</div>
                </div>
              )}
              {selectedSale.cancelReason && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="font-medium text-sm text-red-800">Razón de Anulación:</div>
                  <div className="text-sm text-red-600">{selectedSale.cancelReason}</div>
                  {selectedSale.refundAmount && (
                    <div className="text-sm text-red-600 mt-1">
                      Monto reembolsado: ${selectedSale.refundAmount.toFixed(2)}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Productos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Productos ({selectedSale.items.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {selectedSale.items.map(item => (
                <div key={item.id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium text-sm">{item.productName}</div>
                    <div className="text-xs text-muted-foreground">{item.category}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-sm">${item.price} × {item.quantity}</div>
                    <div className="text-sm text-muted-foreground">${item.subtotal.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Totales */}
            <div className="mt-4 pt-4 border-t space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>${selectedSale.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Impuestos:</span>
                <span>${selectedSale.tax.toFixed(2)}</span>
              </div>
              {selectedSale.discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Descuento:</span>
                  <span>-${selectedSale.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-medium">
                <span>Total:</span>
                <span>${selectedSale.total.toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Acciones */}
        {selectedSale.status === 'Entregado' && (
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-3 justify-end">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      <XCircle className="h-4 w-4 mr-2" />
                      Anular Venta
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Anular venta {selectedSale.saleNumber}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta acción no se puede deshacer. Se marcará la venta como anulada y se procesará el reembolso correspondiente.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleCancelSale(selectedSale.id, 'Anulada desde panel administrativo')}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Confirmar Anulación
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Vista principal - lista de ventas
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2">
            <DollarSign className="h-6 w-6" />
            Gestión de Ventas
          </h2>
          <p className="text-muted-foreground">
            Mostrando {paginatedSales.length} de {filteredAndSortedSales.length} ventas completadas
          </p>
        </div>
        
        <Button onClick={() => setCurrentView('create')}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Venta
        </Button>
      </div>

      {/* Controles de búsqueda y filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por número de venta, cliente o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  {SALE_STATUS.map(status => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={saleTypeFilter} onValueChange={setSaleTypeFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Tipo de venta" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  {SALE_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={paymentMethodFilter} onValueChange={setPaymentMethodFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Método de pago" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los métodos</SelectItem>
                  {PAYMENT_METHODS.map(method => (
                    <SelectItem key={method.value} value={method.value}>
                      {method.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de ventas */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Ventas</CardTitle>
          <CardDescription>
            Registro completo de ventas entregadas, canceladas y anuladas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedSales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell>
                    <div className="font-medium">{sale.saleNumber}</div>
                    <div className="text-xs text-muted-foreground">
                      {format(parseISO(sale.saleDate), 'dd/MM/yyyy', { locale: es })}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{sale.clientName}</div>
                      <div className="text-sm text-muted-foreground">{sale.clientEmail}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {format(parseISO(sale.saleDate), 'dd/MM/yyyy', { locale: es })}
                    </div>
                    {sale.pickupDate && (
                      <div className="text-xs text-muted-foreground">
                        Entregado: {format(parseISO(sale.pickupDate), 'dd/MM/yyyy', { locale: es })}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={getSaleTypeColor(sale.saleType)}>
                      {sale.saleType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(sale.status)}>
                      {sale.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">${sale.total.toFixed(2)}</div>
                    <div className="text-xs text-muted-foreground">
                      {sale.items.length} productos
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => viewSaleDetails(sale)}
                        title="Ver detalles"
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toast.success(`Exportando venta ${sale.saleNumber} a PDF...`)}
                        title="Descargar PDF"
                        className="h-8 w-8 p-0"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      {sale.status === 'Entregado' && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Anular venta"
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Anular venta {sale.saleNumber}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción no se puede deshacer. Se marcará la venta como anulada y se procesará el reembolso correspondiente.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleCancelSale(sale.id, 'Anulada desde listado de ventas')}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Confirmar Anulación
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Paginación */}
          {filteredAndSortedSales.length > 0 && (
            <div className="flex items-center justify-between border-t pt-4 mt-4">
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
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Siguiente
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
