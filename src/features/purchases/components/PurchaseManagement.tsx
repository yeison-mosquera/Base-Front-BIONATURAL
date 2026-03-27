import React, { useState, useMemo } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Badge } from '../../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../../components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { Textarea } from '../../../components/ui/textarea';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { usePersistedState, STORAGE_KEYS, validators, validateFields, generateId, getCurrentDate } from '../../../shared/utils/storage';
import { 
  ShoppingCart, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Building2,
  Package,
  DollarSign,
  Clock,
  Ban,
  Truck,
  FileText,
  Download,
  Filter,
  Calendar,
  X,
  Minus,
  Save
} from 'lucide-react';

interface PurchaseItem {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  description?: string;
}

interface Purchase {
  id: string;
  orderNumber: string;
  supplier: string;
  status: 'Pendiente' | 'Aprobada' | 'Enviada' | 'Recibida' | 'Anulada';
  orderDate: string;
  expectedDate: string;
  receivedDate?: string;
  totalAmount: number;
  items: PurchaseItem[];
  notes?: string;
  createdBy: string;
  approvedBy?: string;
  cancelReason?: string;
  createdDate: string;
  updatedDate: string;
}

// Datos de ejemplo
const SAMPLE_PURCHASES: Purchase[] = [
  {
    id: '1',
    orderNumber: 'OC-2024-001',
    supplier: 'Hierbas Naturales S.A.',
    status: 'Recibida',
    orderDate: '2024-01-15',
    expectedDate: '2024-01-22',
    receivedDate: '2024-01-20',
    totalAmount: 2350.00,
    items: [
      {
        id: '1',
        productName: 'Té Verde Orgánico Premium',
        quantity: 50,
        unitPrice: 25.00,
        totalPrice: 1250.00,
        description: 'Lote: TG2024-001'
      },
      {
        id: '2',
        productName: 'Manzanilla Deshidratada',
        quantity: 40,
        unitPrice: 18.50,
        totalPrice: 740.00,
        description: 'Lote: MZ2024-001'
      },
      {
        id: '3',
        productName: 'Hierba de San Juan',
        quantity: 30,
        unitPrice: 12.00,
        totalPrice: 360.00,
        description: 'Lote: HSJ2024-001'
      }
    ],
    notes: 'Entrega parcial recibida en buen estado',
    createdBy: 'Juan Pérez',
    approvedBy: 'María González',
    createdDate: '2024-01-15',
    updatedDate: '2024-01-20'
  },
  {
    id: '2',
    orderNumber: 'OC-2024-002',
    supplier: 'Essential Oils International',
    status: 'Enviada',
    orderDate: '2024-01-18',
    expectedDate: '2024-01-25',
    totalAmount: 1890.00,
    items: [
      {
        id: '1',
        productName: 'Aceite Esencial de Lavanda',
        quantity: 25,
        unitPrice: 35.00,
        totalPrice: 875.00,
        description: '30ml - Grado terapéutico'
      },
      {
        id: '2',
        productName: 'Aceite Esencial de Eucalipto',
        quantity: 20,
        unitPrice: 28.50,
        totalPrice: 570.00,
        description: '30ml - Grado terapéutico'
      },
      {
        id: '3',
        productName: 'Aceite Esencial de Romero',
        quantity: 15,
        unitPrice: 29.60,
        totalPrice: 444.00,
        description: '30ml - Grado terapéutico'
      }
    ],
    notes: 'Pedido urgente para restock',
    createdBy: 'Ana López',
    approvedBy: 'Carlos Ruiz',
    createdDate: '2024-01-18',
    updatedDate: '2024-01-19'
  },
  {
    id: '3',
    orderNumber: 'OC-2024-003',
    supplier: 'Orgánicos del Valle',
    status: 'Aprobada',
    orderDate: '2024-01-20',
    expectedDate: '2024-01-28',
    totalAmount: 3250.00,
    items: [
      {
        id: '1',
        productName: 'Cúrcuma en Polvo Orgánica',
        quantity: 100,
        unitPrice: 18.50,
        totalPrice: 1850.00,
        description: '500g por unidad'
      },
      {
        id: '2',
        productName: 'Jengibre en Polvo Orgánico',
        quantity: 75,
        unitPrice: 16.00,
        totalPrice: 1200.00,
        description: '500g por unidad'
      },
      {
        id: '3',
        productName: 'Moringa en Polvo',
        quantity: 40,
        unitPrice: 5.00,
        totalPrice: 200.00,
        description: '250g por unidad'
      }
    ],
    notes: 'Solicitar certificados orgánicos',
    createdBy: 'Luis Mendoza',
    approvedBy: 'María González',
    createdDate: '2024-01-20',
    updatedDate: '2024-01-21'
  },
  {
    id: '4',
    orderNumber: 'OC-2024-004',
    supplier: 'Natural Life Corp',
    status: 'Pendiente',
    orderDate: '2024-01-22',
    expectedDate: '2024-01-30',
    totalAmount: 4200.00,
    items: [
      {
        id: '1',
        productName: 'Complejo Vitamínico Natural',
        quantity: 60,
        unitPrice: 42.00,
        totalPrice: 2520.00,
        description: '90 cápsulas por frasco'
      },
      {
        id: '2',
        productName: 'Omega 3 Natural',
        quantity: 40,
        unitPrice: 32.00,
        totalPrice: 1280.00,
        description: '60 cápsulas por frasco'
      },
      {
        id: '3',
        productName: 'Probióticos Premium',
        quantity: 20,
        unitPrice: 20.00,
        totalPrice: 400.00,
        description: '30 cápsulas por frasco'
      }
    ],
    notes: 'Verificar fecha de vencimiento mínima 18 meses',
    createdBy: 'Carmen Silva',
    createdDate: '2024-01-22',
    updatedDate: '2024-01-22'
  }
];

const SUPPLIERS = [
  'Hierbas Naturales S.A.',
  'Essential Oils International',
  'Orgánicos del Valle',
  'Natural Life Corp',
  'Botánica Especializada',
  'Cosméticos Verdes',
  'Herbal Consultores',
  'Extractos Premium'
];

const PURCHASE_STATUS = [
  { value: 'Pendiente', label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'Aprobada', label: 'Aprobada', color: 'bg-blue-100 text-blue-800' },
  { value: 'Enviada', label: 'Enviada', color: 'bg-purple-100 text-purple-800' },
  { value: 'Recibida', label: 'Recibida', color: 'bg-green-100 text-green-800' },
  { value: 'Anulada', label: 'Anulada', color: 'bg-red-100 text-red-800' }
];

const ITEMS_PER_PAGE = 5;

// Datos de productos disponibles para compra
const AVAILABLE_PRODUCTS = [
  { id: '1', name: 'Té Verde Orgánico', price: 22.00, category: 'Tés e Infusiones' },
  { id: '2', name: 'Aceite Esencial de Lavanda', price: 32.00, category: 'Aceites Esenciales' },
  { id: '3', name: 'Hierba de San Juan', price: 15.50, category: 'Hierbas Medicinales' },
  { id: '4', name: 'Cúrcuma en Polvo Orgánica', price: 18.50, category: 'Superalimentos' },
  { id: '5', name: 'Manzanilla Deshidratada', price: 16.00, category: 'Tés e Infusiones' },
  { id: '6', name: 'Aceite Esencial de Eucalipto', price: 28.50, category: 'Aceites Esenciales' },
  { id: '7', name: 'Jengibre en Polvo Orgánico', price: 14.00, category: 'Superalimentos' },
  { id: '8', name: 'Moringa en Polvo', price: 24.00, category: 'Superalimentos' },
  { id: '9', name: 'Complejo Vitamínico Natural', price: 38.00, category: 'Suplementos' },
  { id: '10', name: 'Omega 3 Natural', price: 29.00, category: 'Suplementos' }
];

interface NewOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  description?: string;
}

interface PurchaseManagementProps {
  userRole?: string;
}

export function PurchaseManagement({ userRole = 'Administrador' }: PurchaseManagementProps) {
  const [purchases, setPurchases] = usePersistedState<Purchase[]>(
    STORAGE_KEYS.PURCHASES,
    SAMPLE_PURCHASES
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'orderNumber' | 'supplier' | 'orderDate' | 'totalAmount' | 'status'>('orderDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'detail' | 'create'>('list');

  // Estados para nueva orden de compra
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [newOrderData, setNewOrderData] = useState({
    supplier: '',
    expectedDate: '',
    notes: ''
  });
  const [newOrderItems, setNewOrderItems] = useState<NewOrderItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [productQuantity, setProductQuantity] = useState(1);
  const [productPrice, setProductPrice] = useState(0);
  const [productDescription, setProductDescription] = useState('');
  const [productSearchTerm, setProductSearchTerm] = useState('');

  // Estados para el modal de reportes
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportFilters, setReportFilters] = useState({
    startDate: '',
    endDate: '',
    supplier: 'all',
    status: 'all'
  });

  // Filtrar y ordenar compras
  const filteredAndSortedPurchases = useMemo(() => {
    let filtered = purchases.filter(purchase => {
      const matchesSearch = purchase.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           purchase.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           purchase.createdBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           purchase.items.some(item => item.productName.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = statusFilter === 'all' || purchase.status === statusFilter;
      const matchesSupplier = supplierFilter === 'all' || purchase.supplier === supplierFilter;
      
      return matchesSearch && matchesStatus && matchesSupplier;
    });

    // Ordenamiento
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'orderNumber':
          aValue = a.orderNumber.toLowerCase();
          bValue = b.orderNumber.toLowerCase();
          break;
        case 'supplier':
          aValue = a.supplier.toLowerCase();
          bValue = b.supplier.toLowerCase();
          break;
        case 'orderDate':
          aValue = new Date(a.orderDate);
          bValue = new Date(b.orderDate);
          break;
        case 'totalAmount':
          aValue = a.totalAmount;
          bValue = b.totalAmount;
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
  }, [purchases, searchTerm, statusFilter, supplierFilter, sortBy, sortOrder]);

  // Paginación
  const totalPages = Math.ceil(filteredAndSortedPurchases.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedPurchases = filteredAndSortedPurchases.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Cambiar estado de compra
  const changeStatus = (purchaseId: string, newStatus: Purchase['status'], reason?: string) => {
    setPurchases(prev => prev.map(purchase => {
      if (purchase.id === purchaseId) {
        const updatedPurchase = {
          ...purchase,
          status: newStatus,
          updatedDate: new Date().toISOString().split('T')[0]
        };

        if (newStatus === 'Recibida') {
          updatedPurchase.receivedDate = new Date().toISOString().split('T')[0];
        }

        if (newStatus === 'Anulada' && reason) {
          updatedPurchase.cancelReason = reason;
        }

        return updatedPurchase;
      }
      return purchase;
    }));

    const purchase = purchases.find(p => p.id === purchaseId);
    if (purchase) {
      toast.success(`Orden "${purchase.orderNumber}" marcada como ${newStatus}`);
    }
  };

  // Anular compra
  const handleCancelPurchase = (purchaseId: string, reason: string) => {
    if (!reason.trim()) {
      toast.error('Debe especificar el motivo de la anulación');
      return;
    }

    changeStatus(purchaseId, 'Anulada', reason);
  };

  // Obtener color del estado
  const getStatusColor = (status: string) => {
    const statusData = PURCHASE_STATUS.find(s => s.value === status);
    return statusData?.color || 'bg-gray-100 text-gray-800';
  };

  // Ver detalles de la compra
  const viewPurchaseDetails = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setCurrentView('detail');
  };

  // Funciones para el reporte
  const openReportModal = () => {
    setIsReportModalOpen(true);
  };

  const closeReportModal = () => {
    setIsReportModalOpen(false);
    setReportFilters({
      startDate: '',
      endDate: '',
      supplier: 'all',
      status: 'all'
    });
  };

  const getFilteredReportData = () => {
    let filteredData = purchases;

    // Filtrar por fecha
    if (reportFilters.startDate) {
      filteredData = filteredData.filter(purchase => 
        purchase.orderDate >= reportFilters.startDate
      );
    }
    if (reportFilters.endDate) {
      filteredData = filteredData.filter(purchase => 
        purchase.orderDate <= reportFilters.endDate
      );
    }

    // Filtrar por proveedor
    if (reportFilters.supplier !== 'all') {
      filteredData = filteredData.filter(purchase => 
        purchase.supplier === reportFilters.supplier
      );
    }

    // Filtrar por estado
    if (reportFilters.status !== 'all') {
      filteredData = filteredData.filter(purchase => 
        purchase.status === reportFilters.status
      );
    }

    return filteredData;
  };

  const exportToPDF = () => {
    const filteredData = getFilteredReportData();
    // Aquí iría la lógica real de exportación a PDF
    toast.success(`Exportando ${filteredData.length} compras a PDF...`);
    closeReportModal();
  };

  const exportToExcel = () => {
    const filteredData = getFilteredReportData();
    // Aquí iría la lógica real de exportación a Excel
    toast.success(`Exportando ${filteredData.length} compras a Excel...`);
    closeReportModal();
  };

  // Funciones para nueva orden de compra
  const canCreateOrders = () => {
    return userRole === 'Administrador' || userRole === 'Bodega';
  };

  const openCreateOrderForm = () => {
    if (!canCreateOrders()) {
      toast.error('No tienes permisos para crear órdenes de compra');
      return;
    }
    setCurrentView('create');
    setIsCreatingOrder(false);
    resetNewOrderForm();
  };

  const resetNewOrderForm = () => {
    setNewOrderData({
      supplier: '',
      expectedDate: '',
      notes: ''
    });
    setNewOrderItems([]);
    setSelectedProduct('');
    setProductQuantity(1);
    setProductPrice(0);
    setProductDescription('');
    setProductSearchTerm('');
  };

  const filteredProducts = AVAILABLE_PRODUCTS.filter(product =>
    product.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(productSearchTerm.toLowerCase())
  );

  const addProductToOrder = () => {
    if (!selectedProduct) {
      toast.error('Selecciona un producto');
      return;
    }

    if (productQuantity <= 0) {
      toast.error('La cantidad debe ser mayor a 0');
      return;
    }

    if (productPrice <= 0) {
      toast.error('El precio debe ser mayor a 0');
      return;
    }

    const product = AVAILABLE_PRODUCTS.find(p => p.id === selectedProduct);
    if (!product) return;

    // Verificar si el producto ya está en la orden
    const existingItemIndex = newOrderItems.findIndex(item => item.productId === selectedProduct);
    
    if (existingItemIndex >= 0) {
      // Actualizar item existente
      const updatedItems = [...newOrderItems];
      updatedItems[existingItemIndex].quantity += productQuantity;
      updatedItems[existingItemIndex].totalPrice = updatedItems[existingItemIndex].quantity * productPrice;
      setNewOrderItems(updatedItems);
      toast.success('Cantidad actualizada en la orden');
    } else {
      // Agregar nuevo item
      const newItem: NewOrderItem = {
        productId: selectedProduct,
        productName: product.name,
        quantity: productQuantity,
        unitPrice: productPrice,
        totalPrice: productQuantity * productPrice,
        description: productDescription || undefined
      };
      
      setNewOrderItems(prev => [...prev, newItem]);
      toast.success('Producto agregado a la orden');
    }

    // Reset form
    setSelectedProduct('');
    setProductQuantity(1);
    setProductPrice(0);
    setProductDescription('');
  };

  const removeProductFromOrder = (productId: string) => {
    setNewOrderItems(prev => prev.filter(item => item.productId !== productId));
    toast.success('Producto eliminado de la orden');
  };

  const updateOrderItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeProductFromOrder(productId);
      return;
    }

    setNewOrderItems(prev => prev.map(item => 
      item.productId === productId 
        ? { ...item, quantity, totalPrice: quantity * item.unitPrice }
        : item
    ));
  };

  const updateOrderItemPrice = (productId: string, price: number) => {
    if (price < 0) return;

    setNewOrderItems(prev => prev.map(item => 
      item.productId === productId 
        ? { ...item, unitPrice: price, totalPrice: item.quantity * price }
        : item
    ));
  };

  // Cálculos de la orden
  const calculateOrderTotals = () => {
    const subtotal = newOrderItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const taxRate = 0.19; // 19% IVA
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    return { subtotal, tax, total };
  };

  const generateOrderNumber = () => {
    const year = new Date().getFullYear();
    const lastOrder = purchases.length > 0 ? purchases[purchases.length - 1] : null;
    const lastNumber = lastOrder ? parseInt(lastOrder.orderNumber.split('-')[2]) : 0;
    return `OC-${year}-${String(lastNumber + 1).padStart(3, '0')}`;
  };

  const createPurchaseOrder = () => {
    // Validaciones
    if (!newOrderData.supplier) {
      toast.error('Selecciona un proveedor');
      return;
    }

    if (!newOrderData.expectedDate) {
      toast.error('Especifica la fecha estimada de entrega');
      return;
    }

    if (newOrderItems.length === 0) {
      toast.error('Agrega al menos un producto a la orden');
      return;
    }

    const expectedDate = new Date(newOrderData.expectedDate);
    const today = new Date();
    if (expectedDate <= today) {
      toast.error('La fecha de entrega debe ser posterior a hoy');
      return;
    }

    setIsCreatingOrder(true);

    // Simular tiempo de procesamiento
    setTimeout(() => {
      const { total } = calculateOrderTotals();
      const orderNumber = generateOrderNumber();
      
      const newPurchase: Purchase = {
        id: String(Date.now()),
        orderNumber,
        supplier: newOrderData.supplier,
        status: 'Pendiente',
        orderDate: new Date().toISOString().split('T')[0],
        expectedDate: newOrderData.expectedDate,
        totalAmount: total,
        items: newOrderItems.map((item, index) => ({
          id: String(index + 1),
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          description: item.description
        })),
        notes: newOrderData.notes || undefined,
        createdBy: 'Usuario Actual', // En un sistema real, esto vendría del contexto de usuario
        createdDate: new Date().toISOString().split('T')[0],
        updatedDate: new Date().toISOString().split('T')[0]
      };

      setPurchases(prev => [...prev, newPurchase]);
      toast.success(`Orden de compra ${orderNumber} creada exitosamente`);
      setCurrentView('list');
      resetNewOrderForm();
      setIsCreatingOrder(false);
    }, 1500);
  };

  // Vista de formulario de nueva orden
  if (currentView === 'create') {
    const { subtotal, tax, total } = calculateOrderTotals();

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Nueva Orden de Compra</h2>
            <p className="text-muted-foreground">Crear una nueva orden de compra a proveedor</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Información General */}
          <div className="lg:col-span-2 space-y-6">
            {/* Datos del Proveedor */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Información del Proveedor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="supplier">Proveedor *</Label>
                  <Select value={newOrderData.supplier} onValueChange={(value) => setNewOrderData(prev => ({ ...prev, supplier: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar proveedor" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPLIERS.map(supplier => (
                        <SelectItem key={supplier} value={supplier}>
                          {supplier}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="expectedDate">Fecha Estimada de Entrega *</Label>
                  <Input
                    id="expectedDate"
                    type="date"
                    value={newOrderData.expectedDate}
                    onChange={(e) => setNewOrderData(prev => ({ ...prev, expectedDate: e.target.value }))}
                    min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notas y Observaciones</Label>
                  <Textarea
                    id="notes"
                    placeholder="Instrucciones especiales, certificaciones requeridas, etc."
                    value={newOrderData.notes}
                    onChange={(e) => setNewOrderData(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Selección de Productos */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Agregar Productos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar productos..."
                    value={productSearchTerm}
                    onChange={(e) => setProductSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="product">Producto *</Label>
                    <Select 
                      value={selectedProduct} 
                      onValueChange={(value) => {
                        setSelectedProduct(value);
                        const product = AVAILABLE_PRODUCTS.find(p => p.id === value);
                        if (product) {
                          setProductPrice(product.price);
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar producto" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredProducts.map(product => (
                          <SelectItem key={product.id} value={product.id}>
                            <div>
                              <div className="font-medium">{product.name}</div>
                              <div className="text-sm text-muted-foreground">{product.category} - ${product.price}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="quantity">Cantidad *</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={productQuantity}
                      onChange={(e) => setProductQuantity(parseInt(e.target.value) || 1)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="price">Precio Unitario *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={productPrice}
                      onChange={(e) => setProductPrice(parseFloat(e.target.value) || 0)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Descripción/Especificaciones</Label>
                    <Input
                      id="description"
                      placeholder="Ej: Lote específico, presentación, etc."
                      value={productDescription}
                      onChange={(e) => setProductDescription(e.target.value)}
                    />
                  </div>
                </div>

                <Button onClick={addProductToOrder} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Producto a la Orden
                </Button>
              </CardContent>
            </Card>

            {/* Lista de Productos Agregados */}
            {newOrderItems.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Productos en la Orden ({newOrderItems.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Producto</TableHead>
                        <TableHead>Cantidad</TableHead>
                        <TableHead>Precio Unit.</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {newOrderItems.map((item) => (
                        <TableRow key={item.productId}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{item.productName}</div>
                              {item.description && (
                                <div className="text-sm text-muted-foreground">{item.description}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => updateOrderItemQuantity(item.productId, parseInt(e.target.value) || 0)}
                              className="w-20"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              value={item.unitPrice}
                              onChange={(e) => updateOrderItemPrice(item.productId, parseFloat(e.target.value) || 0)}
                              className="w-24"
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            ${item.totalPrice.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeProductFromOrder(item.productId)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Resumen de la Orden */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Resumen de la Orden
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>IVA (19%):</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total:</span>
                      <span className="text-primary">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="text-sm text-muted-foreground space-y-1">
                  <div>Productos: {newOrderItems.length}</div>
                  <div>Unidades: {newOrderItems.reduce((sum, item) => sum + item.quantity, 0)}</div>
                </div>

                <Button
                  onClick={createPurchaseOrder}
                  disabled={isCreatingOrder || !newOrderData.supplier || !newOrderData.expectedDate || newOrderItems.length === 0}
                  className="w-full"
                >
                  {isCreatingOrder ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creando Orden...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Crear Orden de Compra
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Vista Previa */}
            <Card>
              <CardHeader>
                <CardTitle>Vista Previa</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div><strong>Proveedor:</strong> {newOrderData.supplier || 'Sin seleccionar'}</div>
                <div><strong>Fecha estimada:</strong> {newOrderData.expectedDate ? format(parseISO(newOrderData.expectedDate), 'dd/MM/yyyy', { locale: es }) : 'Sin especificar'}</div>
                <div><strong>Estado inicial:</strong> <Badge className="bg-yellow-100 text-yellow-800">Pendiente</Badge></div>
                {newOrderData.notes && (
                  <div><strong>Notas:</strong> {newOrderData.notes}</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Vista de detalles de la compra
  if (currentView === 'detail' && selectedPurchase) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Detalle de Orden {selectedPurchase.orderNumber}</h2>
            <p className="text-muted-foreground">Información completa de la orden de compra</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Información del Proveedor */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Proveedor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <span className="font-medium">{selectedPurchase.supplier}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Creado por: {selectedPurchase.createdBy}
                </div>
                {selectedPurchase.approvedBy && (
                  <div className="text-sm text-muted-foreground">
                    Aprobado por: {selectedPurchase.approvedBy}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Estado de la Orden */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Estado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Badge className={getStatusColor(selectedPurchase.status)}>
                  {selectedPurchase.status}
                </Badge>
                <div className="space-y-2">
                  <div className="text-sm">
                    <span className="font-medium">Fecha de orden: </span>
                    {format(parseISO(selectedPurchase.orderDate), 'dd/MM/yyyy', { locale: es })}
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">Fecha esperada: </span>
                    {format(parseISO(selectedPurchase.expectedDate), 'dd/MM/yyyy', { locale: es })}
                  </div>
                  {selectedPurchase.receivedDate && (
                    <div className="text-sm">
                      <span className="font-medium">Fecha recibida: </span>
                      {format(parseISO(selectedPurchase.receivedDate), 'dd/MM/yyyy', { locale: es })}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total de la Orden */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                ${selectedPurchase.totalAmount.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground mt-2">
                {selectedPurchase.items.length} productos
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Productos de la Orden */}
        <Card>
          <CardHeader>
            <CardTitle>Productos</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Cantidad</TableHead>
                  <TableHead>Precio Unit.</TableHead>
                  <TableHead>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selectedPurchase.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.productName}</TableCell>
                    <TableCell>{item.description || '-'}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>${item.unitPrice.toFixed(2)}</TableCell>
                    <TableCell>${item.totalPrice.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Notas y Observaciones */}
        {selectedPurchase.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Notas y Observaciones</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{selectedPurchase.notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Acciones */}
        <Card>
          <CardHeader>
            <CardTitle>Acciones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 flex-wrap">
              <Select 
                onValueChange={(value) => changeStatus(selectedPurchase.id, value as Purchase['status'])}
                value={selectedPurchase.status}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PURCHASE_STATUS.map(status => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button 
                variant="outline"
                onClick={() => {
                  toast.success(`Exportando orden ${selectedPurchase.orderNumber} a PDF...`);
                }}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Exportar PDF
              </Button>
              
              {(selectedPurchase.status === 'Pendiente' || selectedPurchase.status === 'Aprobada') && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                      <Ban className="h-4 w-4 mr-2" />
                      Anular Orden
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Anular orden de compra?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta acción anulará la orden de compra. Especifique el motivo:
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <Textarea placeholder="Motivo de la anulación..." />
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => handleCancelPurchase(selectedPurchase.id, 'Anulado por usuario')}
                      >
                        Anular Orden
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Vista principal - listado de compras
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2">
            <ShoppingCart className="h-6 w-6" />
            Gestión de Compras
          </h2>
          <p className="text-muted-foreground">
            Administra las órdenes de compra a proveedores ({filteredAndSortedPurchases.length} órdenes)
          </p>
        </div>
        
        <div className="flex gap-3">
          {/* Botón Nueva Orden de Compra */}
          {canCreateOrders() && (
            <Button
              onClick={openCreateOrderForm}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Nueva Orden de Compra
            </Button>
          )}
          
          {/* Botón Generar Reporte */}
          <Button
            variant="outline"
            onClick={openReportModal}
            className="flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            Generar Reporte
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
                placeholder="Buscar por número de orden, proveedor o producto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  {PURCHASE_STATUS.map(status => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Proveedor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los proveedores</SelectItem>
                  {SUPPLIERS.map(supplier => (
                    <SelectItem key={supplier} value={supplier}>
                      {supplier}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="orderDate">Fecha</SelectItem>
                  <SelectItem value="orderNumber">Número</SelectItem>
                  <SelectItem value="supplier">Proveedor</SelectItem>
                  <SelectItem value="totalAmount">Monto</SelectItem>
                  <SelectItem value="status">Estado</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de compras */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Órdenes de Compra</CardTitle>
          <CardDescription>
            Mostrando {paginatedPurchases.length} de {filteredAndSortedPurchases.length} órdenes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Proveedor</TableHead>
                <TableHead>Fecha Orden</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Monto Total</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedPurchases.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell className="font-medium">{purchase.orderNumber}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{purchase.supplier}</div>
                      <div className="text-sm text-muted-foreground">
                        {purchase.items.length} producto{purchase.items.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {format(parseISO(purchase.orderDate), 'dd/MM/yyyy', { locale: es })}
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(purchase.status)}>
                      {purchase.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    ${purchase.totalAmount.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => viewPurchaseDetails(purchase)}
                        title="Ver detalles"
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toast.success(`Exportando orden ${purchase.orderNumber} a PDF...`)}
                        title="Descargar PDF"
                        className="h-8 w-8 p-0"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      {(purchase.status === 'Pendiente' || purchase.status === 'Aprobada') && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Anular orden"
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Anular orden de compra {purchase.orderNumber}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción anulará la orden de compra. Especifique el motivo:
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <Textarea 
                              id={`cancel-reason-${purchase.id}`}
                              placeholder="Motivo de la anulación..." 
                            />
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => {
                                  const textarea = document.getElementById(`cancel-reason-${purchase.id}`) as HTMLTextAreaElement;
                                  const reason = textarea?.value || 'Anulado desde listado de compras';
                                  handleCancelPurchase(purchase.id, reason);
                                }}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Anular Orden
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

      {/* Modal de Reportes */}
      <Dialog open={isReportModalOpen} onOpenChange={setIsReportModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generar Reporte de Compras</DialogTitle>
            <DialogDescription>
              Configura los filtros para generar tu reporte personalizado
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Fecha de inicio</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={reportFilters.startDate}
                  onChange={(e) => setReportFilters(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="endDate">Fecha de fin</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={reportFilters.endDate}
                  onChange={(e) => setReportFilters(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="reportSupplier">Proveedor</Label>
              <Select value={reportFilters.supplier} onValueChange={(value) => setReportFilters(prev => ({ ...prev, supplier: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos los proveedores" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los proveedores</SelectItem>
                  {SUPPLIERS.map(supplier => (
                    <SelectItem key={supplier} value={supplier}>
                      {supplier}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="reportStatus">Estado</Label>
              <Select value={reportFilters.status} onValueChange={(value) => setReportFilters(prev => ({ ...prev, status: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos los estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  {PURCHASE_STATUS.map(status => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="text-sm text-muted-foreground">
              <strong>Datos a exportar:</strong> {getFilteredReportData().length} órdenes de compra
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeReportModal}>
              Cancelar
            </Button>
            <Button onClick={exportToExcel}>
              <Download className="h-4 w-4 mr-2" />
              Exportar a Excel
            </Button>
            <Button onClick={exportToPDF}>
              <Download className="h-4 w-4 mr-2" />
              Exportar a PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}