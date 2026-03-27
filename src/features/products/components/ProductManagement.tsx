import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Badge } from '../../../components/ui/badge';
import { Switch } from '../../../components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../../components/ui/alert-dialog';
import { Textarea } from '../../../components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import { toast } from 'sonner';
import { usePersistedState, STORAGE_KEYS, validators, validateFields, generateId, getCurrentDate } from '../../../shared/utils/storage';
import { 
  Package, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  AlertTriangle,
  Eye,
  CheckCircle,
  XCircle,
  Upload,
  X,
  Filter,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Download,
  Star,
  TrendingUp,
  Image as ImageIcon,
  Building2,
  FileText,
  Printer,
  Calendar,
  Camera,
  ShoppingCart,
  Power
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  status: 'Activo' | 'Inactivo' | 'Descontinuado';
  image?: string;
  technicalSheet?: string;
  supplier: string;
  sku: string;
  minStock: number;
  isActive: boolean;
  createdDate: string;
  updatedDate: string;
  totalSales: number;
  lastSaleDate: string | null;
  cost: number;
  margin: number;
  weight?: number;
  barcode?: string;
}

// Productos de ejemplo con datos expandidos
const SAMPLE_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Té Verde Orgánico Premium',
    description: 'Té verde de alta calidad con propiedades antioxidantes naturales, cultivado orgánicamente sin pesticidas.',
    price: 25.00,
    category: 'Tés e Infusiones',
    stock: 45,
    status: 'Activo',
    supplier: 'Hierbas Naturales S.A.',
    sku: 'TV-001',
    minStock: 10,
    isActive: true,
    createdDate: '2023-08-15',
    updatedDate: '2024-01-10',
    totalSales: 245,
    lastSaleDate: '2024-01-20',
    cost: 15.00,
    margin: 40.0,
    weight: 100,
    barcode: '1234567890123',
    image: 'https://images.unsplash.com/photo-1728977627308-1100ae430cef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZXJiYWwlMjB0ZWElMjBzdXBwbGVtZW50c3xlbnwxfHx8fDE3NTUzNjE3MjB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '2',
    name: 'Aceite Esencial de Lavanda',
    description: 'Aceite esencial puro de lavanda, ideal para aromaterapia y relajación profunda.',
    price: 35.00,
    category: 'Aceites Esenciales',
    stock: 8,
    status: 'Activo',
    supplier: 'Essential Oils International',
    sku: 'AE-002',
    minStock: 15,
    isActive: true,
    createdDate: '2023-09-20',
    updatedDate: '2024-01-08',
    totalSales: 189,
    lastSaleDate: '2024-01-19',
    cost: 22.00,
    margin: 37.1,
    weight: 30,
    barcode: '2345678901234',
    image: 'https://images.unsplash.com/photo-1608571424266-edeb9bbefdec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlc3NlbnRpYWwlMjBvaWxzJTIwbmF0dXJhbHxlbnwxfHx8fDE3NTUzNjE3MjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '3',
    name: 'Cúrcuma en Polvo Orgánica',
    description: 'Cúrcuma orgánica molida, potente anti-inflamatorio natural con alta concentración de curcumina.',
    price: 18.50,
    category: 'Hierbas Medicinales',
    stock: 0,
    status: 'Activo',
    supplier: 'Orgánicos del Valle',
    sku: 'CP-003',
    minStock: 20,
    isActive: true,
    createdDate: '2023-07-10',
    updatedDate: '2024-01-15',
    totalSales: 156,
    lastSaleDate: '2024-01-18',
    cost: 12.00,
    margin: 35.1,
    weight: 150,
    barcode: '3456789012345',
    image: 'https://images.unsplash.com/photo-1650964336695-448cc983e700?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYXR1cmFsJTIwaGVyYnMlMjBwbGFudHN8ZW58MXx8fHwxNzU1MzYxNzE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '4',
    name: 'Complejo Vitamínico Natural',
    description: 'Mezcla de vitaminas y minerales naturales para fortalecer el sistema inmunológico.',
    price: 42.00,
    category: 'Suplementos',
    stock: 32,
    status: 'Activo',
    supplier: 'Natural Life Corp',
    sku: 'CVN-004',
    minStock: 15,
    isActive: true,
    createdDate: '2023-10-05',
    updatedDate: '2024-01-12',
    totalSales: 134,
    lastSaleDate: '2024-01-21',
    cost: 28.00,
    margin: 33.3,
    weight: 90,
    barcode: '4567890123456',
    image: 'https://images.unsplash.com/photo-1582008104926-f3048e757d27?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwbmF0dXJhbCUyMHByb2R1Y3RzfGVufDF8fHx8MTc1NTI5MjY0Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '5',
    name: 'Extracto de Ginkgo Biloba',
    description: 'Extracto concentrado de Ginkgo Biloba para mejorar la circulación y función cognitiva.',
    price: 29.90,
    category: 'Suplementos',
    stock: 18,
    status: 'Activo',
    supplier: 'Botánica Especializada',
    sku: 'GB-005',
    minStock: 12,
    isActive: true,
    createdDate: '2023-11-18',
    updatedDate: '2024-01-05',
    totalSales: 87,
    lastSaleDate: '2024-01-16',
    cost: 19.50,
    margin: 34.8,
    weight: 60,
    barcode: '5678901234567'
  }
];

// Datos de referencia
const CATEGORIES = [
  'Tés e Infusiones',
  'Aceites Esenciales',
  'Hierbas Medicinales',
  'Suplementos',
  'Cosméticos Naturales',
  'Alimentos Orgánicos',
  'Aromerapia',
  'Medicina Alternativa'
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

const PRODUCT_STATUS = [
  { value: 'Activo', label: 'Activo', color: 'bg-green-100 text-green-800' },
  { value: 'Inactivo', label: 'Inactivo', color: 'bg-gray-100 text-gray-800' },
  { value: 'Descontinuado', label: 'Descontinuado', color: 'bg-red-100 text-red-800' }
];

const ITEMS_PER_PAGE = 5;

interface ProductManagementProps {
  products?: Product[];
  onAddProduct?: (product: Product) => void;
  onUpdateProduct?: (product: Product) => void;
  onDeleteProduct?: (productId: string) => void;
}

export function ProductManagement({ 
  products: externalProducts,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct
}: ProductManagementProps = {}) {
  // Si se pasan productos externos (desde App.tsx), usarlos; si no, usar localStorage
  const [localProducts, setLocalProducts] = usePersistedState<Product[]>(
    STORAGE_KEYS.PRODUCTS,
    SAMPLE_PRODUCTS
  );
  
  // Determinar si usar productos externos o locales
  const useExternalProducts = externalProducts !== undefined;
  const products = useExternalProducts ? externalProducts : localProducts;

  // Cargar categorías del localStorage
  const [categoriesFromStorage] = usePersistedState<any[]>(STORAGE_KEYS.CATEGORIES, []);
  const availableCategories = categoriesFromStorage.length > 0 
    ? categoriesFromStorage.filter((cat: any) => cat.isActive).map((cat: any) => cat.name)
    : CATEGORIES;

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'stock' | 'sales' | 'created'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'edit' | 'detail'>('list');

  // Resetear página cuando cambian los filtros o búsqueda
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter, statusFilter, supplierFilter]);

  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    minStock: '',
    supplier: '',
    sku: '',
    status: 'Activo' as Product['status'],
    isActive: true,
    cost: '',
    weight: '',
    barcode: ''
  });

  // Estado para imágenes
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [technicalSheetFile, setTechnicalSheetFile] = useState<File | null>(null);
  const [technicalSheetPreview, setTechnicalSheetPreview] = useState<string>('');

  // Filtrar y ordenar productos
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (product.barcode && product.barcode.includes(searchTerm)) ||
                           product.supplier.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
      const matchesSupplier = supplierFilter === 'all' || product.supplier === supplierFilter;
      
      return matchesSearch && matchesCategory && matchesStatus && matchesSupplier;
    });

    // Ordenamiento
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'price':
          aValue = a.price;
          bValue = b.price;
          break;
        case 'stock':
          aValue = a.stock;
          bValue = b.stock;
          break;
        case 'sales':
          aValue = a.totalSales;
          bValue = b.totalSales;
          break;
        case 'created':
          aValue = new Date(a.createdDate);
          bValue = new Date(b.createdDate);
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
  }, [products, searchTerm, categoryFilter, statusFilter, supplierFilter, sortBy, sortOrder]);

  // Paginación
  const totalPages = Math.ceil(filteredAndSortedProducts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredAndSortedProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Obtener color del estado
  const getStatusColor = (status: string) => {
    const statusData = PRODUCT_STATUS.find(s => s.value === status);
    return statusData?.color || 'bg-gray-100 text-gray-800';
  };

  // Badge de stock
  const getStockBadge = (stock: number, minStock: number) => {
    if (stock === 0) {
      return <Badge variant="destructive" className="flex items-center gap-1">
        <XCircle className="h-3 w-3" />
        Agotado
      </Badge>;
    } else if (stock <= minStock) {
      return <Badge className="bg-orange-100 text-orange-800 flex items-center gap-1">
        <AlertTriangle className="h-3 w-3" />
        Stock Crítico
      </Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
        <CheckCircle className="h-3 w-3" />
        En Stock
      </Badge>;
    }
  };

  // Manejar imagen principal
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Manejar ficha técnica
  const handleTechnicalSheetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setTechnicalSheetFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setTechnicalSheetPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Limpiar formulario
  const clearForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
      minStock: '',
      supplier: '',
      sku: '',
      status: 'Activo',
      isActive: true,
      cost: '',
      weight: '',
      barcode: ''
    });
    setImageFile(null);
    setImagePreview('');
    setTechnicalSheetFile(null);
    setTechnicalSheetPreview('');
  };

  // Generar SKU automático
  const generateSKU = () => {
    const categoryCode = formData.category.substring(0, 2).toUpperCase();
    const timestamp = Date.now().toString().slice(-6);
    return `${categoryCode}-${timestamp}`;
  };

  // Generar código de barras automático
  const generateBarcode = () => {
    return Date.now().toString() + Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  };

  // Crear producto
  const handleCreateProduct = () => {
    console.log('=== INICIANDO CREACIÓN DE PRODUCTO ===');
    console.log('Datos del formulario:', formData);
    console.log('Productos actuales:', products.length);
    
    // Validaciones con mensajes mejorados
    const errors = validateFields([
      () => validators.required(formData.name, 'Nombre del producto'),
      () => validators.required(formData.category, 'Categoría'),
      () => validators.required(formData.price, 'Precio de venta'),
      () => validators.positiveNumber(formData.price, 'Precio de venta'),
      () => formData.stock ? validators.nonNegativeNumber(formData.stock, 'Stock') : null,
      () => formData.cost ? validators.nonNegativeNumber(formData.cost, 'Costo') : null,
    ]);

    if (errors.length > 0) {
      console.log('❌ ERRORES DE VALIDACIÓN:', errors);
      errors.forEach(error => toast.error(error));
      return;
    }

    console.log('✅ Validación passed correctamente');
    
    // Verificar SKU único
    const sku = formData.sku || generateSKU();
    console.log('SKU generado/usado:', sku);
    if (products.some(p => p.sku === sku)) {
      console.log('❌ SKU DUPLICADO:', sku);
      toast.error('El SKU ya existe, por favor ingresa uno diferente');
      return;
    }

    console.log('✅ SKU es único');
    
    const newProduct: Product = {
      id: generateId(),
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      category: formData.category,
      stock: parseInt(formData.stock) || 0,
      status: formData.status,
      supplier: formData.supplier || SUPPLIERS[0],
      sku: sku,
      minStock: parseInt(formData.minStock) || 5,
      isActive: formData.isActive,
      createdDate: getCurrentDate(),
      updatedDate: getCurrentDate(),
      totalSales: 0,
      lastSaleDate: null,
      cost: parseFloat(formData.cost) || 0,
      margin: formData.price && formData.cost ? ((parseFloat(formData.price) - parseFloat(formData.cost)) / parseFloat(formData.price)) * 100 : 0,
      weight: parseFloat(formData.weight) || undefined,
      barcode: formData.barcode || generateBarcode(),
      image: imagePreview || undefined,
      technicalSheet: technicalSheetPreview || undefined
    };

    console.log('NUEVO PRODUCTO CREADO:', newProduct);
    
    if (useExternalProducts && onAddProduct) {
      console.log('Usando prop onAddProduct para productos externos');
      onAddProduct(newProduct);
    } else {
      console.log('Guardando en localStorage...');
      console.log('Productos ANTES:', localProducts.length);
      setLocalProducts(prev => {
        const updated = [...prev, newProduct];
        console.log('Productos DESPUÉS:', updated.length);
        console.log('Producto agregado:', newProduct.name);
        return updated;
      });
    }
    
    toast.success(
      `✅ Producto "${newProduct.name}" guardado exitosamente`,
      {
        description: `SKU: ${newProduct.sku} | Precio: $${newProduct.price.toFixed(2)} | Stock: ${newProduct.stock}`,
        duration: 5000
      }
    );
    
    console.log('Limpiando formulario...');
    clearForm();
    console.log('Volviendo a vista de lista...');
    setCurrentView('list');
    console.log('=== FIN CREACION DE PRODUCTO ===');
  };

  // Editar producto
  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
      minStock: product.minStock.toString(),
      supplier: product.supplier,
      sku: product.sku,
      status: product.status,
      isActive: product.isActive,
      cost: product.cost.toString(),
      weight: product.weight?.toString() || '',
      barcode: product.barcode || ''
    });
    setImagePreview(product.image || '');
    setTechnicalSheetPreview(product.technicalSheet || '');
    setCurrentView('edit');
  };

  // Actualizar producto
  const handleUpdateProduct = () => {
    if (!selectedProduct) {
      toast.error('No hay un producto seleccionado');
      return;
    }

    // Validaciones con mensajes mejorados
    const errors = validateFields([
      () => validators.required(formData.name, 'Nombre del producto'),
      () => validators.required(formData.category, 'Categoría'),
      () => validators.required(formData.price, 'Precio de venta'),
      () => validators.positiveNumber(formData.price, 'Precio de venta'),
      () => formData.stock ? validators.nonNegativeNumber(formData.stock, 'Stock') : null,
      () => formData.cost ? validators.nonNegativeNumber(formData.cost, 'Costo') : null,
    ]);

    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return;
    }

    // Verificar SKU único (excluyendo el producto actual)
    if (products.some(p => p.sku === formData.sku && p.id !== selectedProduct.id)) {
      toast.error('El SKU ya existe, por favor ingresa uno diferente');
      return;
    }

    const updatedProduct: Product = {
      ...selectedProduct,
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      category: formData.category,
      stock: parseInt(formData.stock) || 0,
      status: formData.status,
      supplier: formData.supplier,
      sku: formData.sku,
      minStock: parseInt(formData.minStock) || 5,
      isActive: formData.isActive,
      updatedDate: getCurrentDate(),
      cost: parseFloat(formData.cost) || 0,
      margin: formData.price && formData.cost ? ((parseFloat(formData.price) - parseFloat(formData.cost)) / parseFloat(formData.price)) * 100 : 0,
      weight: parseFloat(formData.weight) || undefined,
      barcode: formData.barcode || undefined,
      image: imagePreview || undefined,
      technicalSheet: technicalSheetPreview || undefined
    };

    if (useExternalProducts && onUpdateProduct) {
      onUpdateProduct(updatedProduct);
    } else {
      setLocalProducts(prev => prev.map(p => p.id === selectedProduct.id ? updatedProduct : p));
    }
    
    toast.success(
      `✅ Producto "${updatedProduct.name}" actualizado exitosamente`,
      {
        description: `SKU: ${updatedProduct.sku} | Precio: $${updatedProduct.price.toFixed(2)}`,
        duration: 5000
      }
    );
    clearForm();
    setCurrentView('list');
    setSelectedProduct(null);
  };

  // Ver detalle del producto
  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('detail');
  };

  // Cambiar estado del producto
  const handleToggleStatus = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      const newStatus = product.status === 'Activo' ? 'Inactivo' : 'Activo';
      const updatedProduct = { ...product, status: newStatus, updatedDate: new Date().toISOString().split('T')[0] };
      
      if (useExternalProducts && onUpdateProduct) {
        onUpdateProduct(updatedProduct);
      } else {
        setLocalProducts(prev => prev.map(p => p.id === productId ? updatedProduct : p));
      }
      toast.success(`Estado del producto cambiado a ${newStatus}`);
    }
  };

  // Eliminar producto
  const handleDeleteProductLocal = (productId: string) => {
    const product = products.find(p => p.id === productId);
    
    if (useExternalProducts && onDeleteProduct) {
      onDeleteProduct(productId);
    } else {
      setLocalProducts(prev => prev.filter(product => product.id !== productId));
    }
    toast.success(`Producto "${product?.name}" eliminado exitosamente`);
  };

  // Generar reporte
  const handleGenerateReport = () => {
    const reportData = {
      totalProducts: products.length,
      activeProducts: products.filter(p => p.status === 'Activo').length,
      lowStockProducts: products.filter(p => p.stock <= p.minStock).length,
      outOfStockProducts: products.filter(p => p.stock === 0).length,
      totalValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0),
      categories: CATEGORIES.map(cat => ({
        name: cat,
        count: products.filter(p => p.category === cat).length
      })).filter(c => c.count > 0)
    };

    // Simular descarga de reporte
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-productos-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast.success('Reporte generado y descargado exitosamente');
  };

  // Renderizar vista de creación/edición de producto
  const renderProductForm = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => {
            setCurrentView('list');
            clearForm();
            setSelectedProduct(null);
          }}>
            <ChevronLeft className="h-4 w-4" />
            Volver
          </Button>
          <h2>{currentView === 'create' ? 'Nuevo Producto' : 'Editar Producto'}</h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => {
            setCurrentView('list');
            clearForm();
            setSelectedProduct(null);
          }}>
            Cancelar
          </Button>
          <Button onClick={currentView === 'create' ? handleCreateProduct : handleUpdateProduct}>
            <Package className="h-4 w-4 mr-2" />
            {currentView === 'create' ? 'Crear Producto' : 'Actualizar Producto'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulario principal */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información Básica</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Nombre del Producto *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Ej: Té Verde Orgánico Premium"
                  />
                </div>
                <div>
                  <Label htmlFor="sku">SKU</Label>
                  <div className="flex gap-2">
                    <Input
                      id="sku"
                      value={formData.sku}
                      onChange={(e) => setFormData({...formData, sku: e.target.value})}
                      placeholder="Ej: TV-001"
                    />
                    <Button 
                      type="button"
                      variant="outline" 
                      size="sm"
                      onClick={() => setFormData({...formData, sku: generateSKU()})}
                      disabled={!formData.category}
                    >
                      Auto
                    </Button>
                  </div>
                  {!formData.category && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Selecciona una categoría para generar SKU automático
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Descripción detallada del producto..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="category">Categoría *</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCategories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Precio e Inventario</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Precio de Venta *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    placeholder="0.00"
                    className={!formData.price ? 'border-red-300' : ''}
                  />
                </div>
                <div>
                  <Label htmlFor="cost">Precio de Costo</Label>
                  <Input
                    id="cost"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.cost}
                    onChange={(e) => setFormData({...formData, cost: e.target.value})}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="stock">Stock Actual</Label>
                  <Input
                    id="stock"
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="minStock">Stock Mínimo</Label>
                  <Input
                    id="minStock"
                    type="number"
                    min="0"
                    value={formData.minStock}
                    onChange={(e) => setFormData({...formData, minStock: e.target.value})}
                    placeholder="5"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Nivel de stock para alertas de reposición
                  </p>
                </div>
              </div>

              {formData.price && formData.cost && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm">
                    <strong>Margen:</strong> {((parseFloat(formData.price) - parseFloat(formData.cost)) / parseFloat(formData.price) * 100).toFixed(1)}%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Información Adicional</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Peso (gramos)</Label>
                  <Input
                    id="weight"
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    placeholder="100"
                  />
                </div>
                <div>
                  <Label htmlFor="barcode">Código de Barras</Label>
                  <div className="flex gap-2">
                    <Input
                      id="barcode"
                      value={formData.barcode}
                      onChange={(e) => setFormData({...formData, barcode: e.target.value})}
                      placeholder="1234567890123"
                    />
                    <Button 
                      type="button"
                      variant="outline" 
                      size="sm"
                      onClick={() => setFormData({...formData, barcode: generateBarcode()})}
                    >
                      Auto
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">Estado</Label>
                  <Select value={formData.status} onValueChange={(value: Product['status']) => setFormData({...formData, status: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_STATUS.map(status => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2 mt-8">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({...formData, isActive: checked})}
                  />
                  <Label htmlFor="isActive">Producto Activo</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Panel lateral - Imágenes */}
        <div className="lg:col-span-1 space-y-6">
          {/* Imagen Principal del Producto */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-4 w-4" />
                Imagen del Producto
              </CardTitle>
              <CardDescription>
                Imagen principal que se mostrará en la tienda
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="aspect-square bg-muted rounded-lg overflow-hidden border-2 border-dashed border-muted-foreground/25">
                {imagePreview ? (
                  <div className="relative w-full h-full">
                    <ImageWithFallback
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setImagePreview('');
                        setImageFile(null);
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                    <ImageIcon className="h-12 w-12 mb-2" />
                    <p className="text-sm text-center">Arrastra una imagen aquí o haz clic para seleccionar</p>
                  </div>
                )}
              </div>
              
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <Label htmlFor="image-upload" className="cursor-pointer">
                  <Button variant="outline" className="w-full" asChild>
                    <div>
                      <Upload className="h-4 w-4 mr-2" />
                      Seleccionar Imagen
                    </div>
                  </Button>
                </Label>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                Formatos soportados: JPG, PNG, GIF (máx. 5MB)
              </p>
            </CardContent>
          </Card>

          {/* Ficha Técnica del Producto */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Ficha Técnica
              </CardTitle>
              <CardDescription>
                Imagen con información técnica detallada del producto
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden border-2 border-dashed border-muted-foreground/25">
                {technicalSheetPreview ? (
                  <div className="relative w-full h-full">
                    <ImageWithFallback
                      src={technicalSheetPreview}
                      alt="Ficha Técnica"
                      className="w-full h-full object-cover"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setTechnicalSheetPreview('');
                        setTechnicalSheetFile(null);
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                    <FileText className="h-12 w-12 mb-2" />
                    <p className="text-sm text-center">Ficha técnica del producto</p>
                    <p className="text-xs text-center mt-1">Información nutricional, ingredientes, etc.</p>
                  </div>
                )}
              </div>
              
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleTechnicalSheetChange}
                  className="hidden"
                  id="technical-sheet-upload"
                />
                <Label htmlFor="technical-sheet-upload" className="cursor-pointer">
                  <Button variant="outline" className="w-full" asChild>
                    <div>
                      <Upload className="h-4 w-4 mr-2" />
                      Seleccionar Ficha Técnica
                    </div>
                  </Button>
                </Label>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                Opcional: Imagen con información técnica
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  // Renderizar vista de detalle del producto
  const renderProductDetail = () => {
    if (!selectedProduct) return null;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView('list')}>
              <ChevronLeft className="h-4 w-4" />
              Volver
            </Button>
            <h2>Detalle del Producto</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{selectedProduct.name}</CardTitle>
                <CardDescription>{selectedProduct.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-muted-foreground">SKU</Label>
                    <p className="font-mono">{selectedProduct.sku}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Categoría</Label>
                    <p>{selectedProduct.category}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Proveedor</Label>
                    <p>{selectedProduct.supplier}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Precio</Label>
                    <p className="font-semibold">${selectedProduct.price.toFixed(2)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Costo</Label>
                    <p>${selectedProduct.cost.toFixed(2)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Margen</Label>
                    <p>{selectedProduct.margin.toFixed(1)}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Inventario
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <Label className="text-muted-foreground">Stock actual:</Label>
                    <span className="font-semibold">{selectedProduct.stock}</span>
                  </div>
                  <div className="flex justify-between">
                    <Label className="text-muted-foreground">Stock mínimo:</Label>
                    <span>{selectedProduct.minStock}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <Label className="text-muted-foreground">Estado:</Label>
                    {getStockBadge(selectedProduct.stock, selectedProduct.minStock)}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Ventas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <Label className="text-muted-foreground">Total vendido:</Label>
                    <span className="font-semibold">{selectedProduct.totalSales}</span>
                  </div>
                  <div className="flex justify-between">
                    <Label className="text-muted-foreground">Última venta:</Label>
                    <span>{selectedProduct.lastSaleDate || 'Sin ventas'}</span>
                  </div>
                  <div className="flex justify-between">
                    <Label className="text-muted-foreground">Ingresos:</Label>
                    <span className="font-semibold">${(selectedProduct.totalSales * selectedProduct.price).toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {(selectedProduct.weight || selectedProduct.barcode) && (
              <Card>
                <CardHeader>
                  <CardTitle>Información Adicional</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {selectedProduct.weight && (
                      <div>
                        <Label className="text-muted-foreground">Peso</Label>
                        <p>{selectedProduct.weight}g</p>
                      </div>
                    )}
                    {selectedProduct.barcode && (
                      <div>
                        <Label className="text-muted-foreground">Código de Barras</Label>
                        <p className="font-mono">{selectedProduct.barcode}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Imagen del Producto</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                  {selectedProduct.image ? (
                    <ImageWithFallback
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {selectedProduct.technicalSheet && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Ficha Técnica
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden">
                    <ImageWithFallback
                      src={selectedProduct.technicalSheet}
                      alt="Ficha Técnica"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full mt-3" 
                    onClick={() => window.open(selectedProduct.technicalSheet, '_blank')}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Ver en Tamaño Completo
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card className="mt-4">
              <CardHeader>
                <CardTitle>Estado del Producto</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Estado:</Label>
                  <Badge className={getStatusColor(selectedProduct.status)}>
                    {selectedProduct.status}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <Label>Activo:</Label>
                  <Badge variant={selectedProduct.isActive ? "default" : "secondary"}>
                    {selectedProduct.isActive ? 'Sí' : 'No'}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground">
                  <p>Creado: {selectedProduct.createdDate}</p>
                  <p>Actualizado: {selectedProduct.updatedDate}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  // Renderizar vista de reportes
  const renderReportsView = () => {
    const reportStats = {
      totalProducts: products.length,
      activeProducts: products.filter(p => p.status === 'Activo').length,
      lowStockProducts: products.filter(p => p.stock <= p.minStock).length,
      outOfStockProducts: products.filter(p => p.stock === 0).length,
      totalValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0),
      totalCost: products.reduce((sum, p) => sum + (p.cost * p.stock), 0),
      categories: CATEGORIES.map(cat => ({
        name: cat,
        count: products.filter(p => p.category === cat).length,
        value: products.filter(p => p.category === cat).reduce((sum, p) => sum + (p.price * p.stock), 0)
      })).filter(c => c.count > 0)
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2>Reportes de Productos</h2>
            <p className="text-muted-foreground">
              Análisis y estadísticas del inventario
            </p>
          </div>
          <Button onClick={handleGenerateReport}>
            <Download className="h-4 w-4 mr-2" />
            Generar Reporte
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{reportStats.totalProducts}</p>
                  <p className="text-sm text-muted-foreground">Total Productos</p>
                </div>
                <Package className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-green-600">{reportStats.activeProducts}</p>
                  <p className="text-sm text-muted-foreground">Productos Activos</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-orange-600">{reportStats.lowStockProducts}</p>
                  <p className="text-sm text-muted-foreground">Stock Crítico</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-red-600">{reportStats.outOfStockProducts}</p>
                  <p className="text-sm text-muted-foreground">Agotados</p>
                </div>
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Valor del Inventario</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Valor Total (Precio de Venta):</Label>
                  <span className="text-xl font-bold text-green-600">
                    ${reportStats.totalValue.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <Label>Valor Total (Precio de Costo):</Label>
                  <span className="text-lg font-semibold">
                    ${reportStats.totalCost.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t pt-2">
                  <Label>Margen Potencial:</Label>
                  <span className="text-lg font-semibold text-blue-600">
                    ${(reportStats.totalValue - reportStats.totalCost).toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Productos por Categoría</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reportStats.categories.map(category => (
                  <div key={category.name} className="flex justify-between items-center">
                    <Label className="truncate">{category.name}</Label>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{category.count}</Badge>
                      <span className="text-sm font-medium min-w-0">
                        ${category.value.toFixed(0)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {reportStats.lowStockProducts > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-600">
                <AlertTriangle className="h-5 w-5" />
                Productos con Stock Crítico
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Stock Actual</TableHead>
                      <TableHead>Stock Mínimo</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.filter(p => p.stock <= p.minStock).map(product => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.stock}</TableCell>
                        <TableCell>{product.minStock}</TableCell>
                        <TableCell>{getStockBadge(product.stock, product.minStock)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // Determinar qué vista renderizar
  if (currentView === 'create' || currentView === 'edit') {
    return renderProductForm();
  }

  if (currentView === 'detail') {
    return renderProductDetail();
  }

  if (currentView === 'reports') {
    return renderReportsView();
  }

  // Vista principal - listado de productos
  return (
    <div className="space-y-6">
      {/* Header con filtros y controles */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div>
          <h2>Gestión de Productos</h2>
          <p className="text-muted-foreground">
            Administra el inventario y catálogo de productos
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setCurrentView('reports')}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Reportes
          </Button>
          <Button onClick={() => setCurrentView('create')}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Producto
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, SKU, categoría, código de barras..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {CATEGORIES.map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                {PRODUCT_STATUS.map(status => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={supplierFilter} onValueChange={setSupplierFilter}>
              <SelectTrigger>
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
                <SelectItem value="price-asc">Precio menor</SelectItem>
                <SelectItem value="price-desc">Precio mayor</SelectItem>
                <SelectItem value="stock-asc">Stock menor</SelectItem>
                <SelectItem value="stock-desc">Stock mayor</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de productos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Productos ({filteredAndSortedProducts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted">
                          {product.image ? (
                            <ImageWithFallback
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="h-5 w-5 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{product.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="bg-muted px-2 py-1 rounded text-sm">
                        {product.sku}
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {product.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium">{product.stock} unidades</p>
                        {getStockBadge(product.stock, product.minStock)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={product.status === 'Activo'}
                          onCheckedChange={() => handleToggleStatus(product.id)}
                        />
                        <span className="text-sm text-muted-foreground">
                          {product.status}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleViewProduct(product)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleEditProduct(product)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción no se puede deshacer. Se eliminará permanentemente "{product.name}" del inventario.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteProductLocal(product.id)} className="bg-red-600 hover:bg-red-700">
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
    </div>
  );
}