import React, { useState, useMemo } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Switch } from '../../../components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../../components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { usePersistedState, STORAGE_KEYS } from '../../../shared/utils/storage';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Package, 
  ChevronLeft,
  ChevronRight,
  Eye,
  Package2,
  DollarSign,
  ShoppingBag,
  ImageIcon,
  FileDown,
  Calendar,
  Download,
  Filter
} from 'lucide-react';

// Definición de tipos
interface Category {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdDate: string;
  updatedDate: string;
  productCount: number;
  totalSales: number;
  averagePrice: number;
  lastSaleDate: string | null;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  stock: number;
  status: 'Activo' | 'Inactivo' | 'Descontinuado';
  sku: string;
  supplier: string;
  createdDate: string;
  updatedDate: string;
}

// Categorías de ejemplo
const SAMPLE_CATEGORIES: Category[] = [
  {
    id: '1',
    name: 'Tés e Infusiones',
    description: 'Variedad de tés naturales, infusiones herbales y mezclas orgánicas para el bienestar diario.',
    isActive: true,
    createdDate: '2023-01-15',
    updatedDate: '2024-01-10',
    productCount: 2,
    totalSales: 12500,
    averagePrice: 25.50,
    lastSaleDate: '2024-01-20'
  },
  {
    id: '2', 
    name: 'Aceites Esenciales',
    description: 'Aceites esenciales puros extraídos de plantas medicinales para aromaterapia y bienestar.',
    isActive: true,
    createdDate: '2023-02-20',
    updatedDate: '2024-01-08',
    productCount: 2,
    totalSales: 18900,
    averagePrice: 35.00,
    lastSaleDate: '2024-01-19'
  },
  {
    id: '3',
    name: 'Hierbas Medicinales',
    description: 'Hierbas secas y frescas con propiedades medicinales tradicionales y certificadas.',
    isActive: true,
    createdDate: '2023-01-10',
    updatedDate: '2024-01-15',
    productCount: 1,
    totalSales: 8700,
    averagePrice: 18.50,
    lastSaleDate: '2024-01-18'
  },
  {
    id: '4',
    name: 'Suplementos',
    description: 'Vitaminas, minerales y suplementos naturales para complementar una dieta saludable.',
    isActive: true,
    createdDate: '2023-03-05',
    updatedDate: '2024-01-12',
    productCount: 0,
    totalSales: 25600,
    averagePrice: 42.00,
    lastSaleDate: '2024-01-21'
  }
];

// Productos de ejemplo para cada categoría
const SAMPLE_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Té Verde Orgánico Premium',
    description: 'Té verde premium con propiedades antioxidantes naturales',
    price: 25.00,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500',
    category: 'Tés e Infusiones',
    stock: 45,
    status: 'Activo',
    sku: 'TV-001',
    supplier: 'Hierbas Naturales S.A.',
    createdDate: '2023-01-15',
    updatedDate: '2024-01-10'
  },
  {
    id: '2',
    name: 'Manzanilla Deshidratada',
    description: 'Manzanilla natural para infusiones relajantes',
    price: 18.50,
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500',
    category: 'Tés e Infusiones',
    stock: 32,
    status: 'Activo',
    sku: 'MZ-002',
    supplier: 'Hierbas Naturales S.A.',
    createdDate: '2023-02-01',
    updatedDate: '2024-01-08'
  },
  {
    id: '3',
    name: 'Aceite Esencial de Lavanda',
    description: 'Aceite esencial puro de lavanda para relajación y bienestar',
    price: 35.00,
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500',
    category: 'Aceites Esenciales',
    stock: 28,
    status: 'Activo',
    sku: 'AE-003',
    supplier: 'Essential Oils International',
    createdDate: '2023-02-15',
    updatedDate: '2024-01-12'
  },
  {
    id: '4',
    name: 'Aceite Esencial de Eucalipto',
    description: 'Aceite esencial de eucalipto con propiedades respiratorias',
    price: 28.50,
    image: 'https://images.unsplash.com/photo-1593113630400-ea4288922497?w=500',
    category: 'Aceites Esenciales',
    stock: 15,
    status: 'Activo',
    sku: 'AE-004',
    supplier: 'Essential Oils International',
    createdDate: '2023-03-01',
    updatedDate: '2024-01-05'
  },
  {
    id: '5',
    name: 'Hierba de San Juan',
    description: 'Suplemento natural para el bienestar emocional',
    price: 18.50,
    image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=500',
    category: 'Hierbas Medicinales',
    stock: 40,
    status: 'Activo',
    sku: 'HM-005',
    supplier: 'Botánica Especializada',
    createdDate: '2023-03-10',
    updatedDate: '2024-01-15'
  }
];

const ITEMS_PER_PAGE = 5;

interface CategoryManagementProps {
  userRole?: string;
}

export function CategoryManagement({ userRole = 'Administrador' }: CategoryManagementProps) {
  const [categories, setCategories] = usePersistedState<Category[]>(STORAGE_KEYS.CATEGORIES, SAMPLE_CATEGORIES);
  const [products, setProducts] = usePersistedState<Product[]>(STORAGE_KEYS.PRODUCTS, SAMPLE_PRODUCTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'created' | 'products'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'edit' | 'detail' | 'products'>('list');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  
  // Estados para gestión de productos
  const [isDeleteProductDialogOpen, setIsDeleteProductDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [productStatusFilter, setProductStatusFilter] = useState('all');
  const [currentProductPage, setCurrentProductPage] = useState(1);

  // Estados para gestión de reportes
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportDateFrom, setReportDateFrom] = useState('');
  const [reportDateTo, setReportDateTo] = useState('');
  const [reportFormat, setReportFormat] = useState<'excel' | 'pdf' | 'csv'>('excel');
  const [reportStatusFilter, setReportStatusFilter] = useState('all');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true
  });

  // Filtrar y ordenar categorías
  const filteredAndSortedCategories = useMemo(() => {
    let filtered = categories.filter(category => {
      const matchesSearch = category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           category.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || 
                           (statusFilter === 'active' && category.isActive) ||
                           (statusFilter === 'inactive' && !category.isActive);
      
      return matchesSearch && matchesStatus;
    });

    // Ordenamiento
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'created':
          aValue = new Date(a.createdDate);
          bValue = new Date(b.createdDate);
          break;
        case 'products':
          aValue = a.productCount;
          bValue = b.productCount;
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
  }, [categories, searchTerm, statusFilter, sortBy, sortOrder]);

  // Paginación
  const totalPages = Math.ceil(filteredAndSortedCategories.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCategories = filteredAndSortedCategories.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Funciones para gestión de productos
  const getProductsByCategory = (categoryName: string) => {
    return products.filter(product => product.category === categoryName);
  };

  const handleDeleteProduct = (product: Product) => {
    if (userRole !== 'Administrador') {
      toast.error('No tienes permisos para eliminar productos');
      return;
    }

    setProducts(prev => prev.filter(p => p.id !== product.id));
    
    // Actualizar contador de productos en la categoría
    setCategories(prev => prev.map(cat => 
      cat.name === product.category 
        ? { ...cat, productCount: cat.productCount - 1 }
        : cat
    ));

    setIsDeleteProductDialogOpen(false);
    setProductToDelete(null);
    toast.success(`Producto "${product.name}" eliminado exitosamente`);
  };

  const viewCategoryProducts = (category: Category) => {
    setSelectedCategory(category);
    setCurrentView('products');
    setProductSearchTerm('');
    setProductStatusFilter('all');
    setCurrentProductPage(1);
  };

  // Filtrar productos de la categoría seleccionada
  const filteredCategoryProducts = useMemo(() => {
    if (!selectedCategory) return [];
    
    let filtered = getProductsByCategory(selectedCategory.name).filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
                           product.sku.toLowerCase().includes(productSearchTerm.toLowerCase());
      const matchesStatus = productStatusFilter === 'all' || product.status === productStatusFilter;
      
      return matchesSearch && matchesStatus;
    });

    return filtered;
  }, [selectedCategory, products, productSearchTerm, productStatusFilter]);

  // Paginación de productos
  const totalProductPages = Math.ceil(filteredCategoryProducts.length / ITEMS_PER_PAGE);
  const startProductIndex = (currentProductPage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredCategoryProducts.slice(startProductIndex, startProductIndex + ITEMS_PER_PAGE);

  // Funciones para reportes
  const openReportModal = () => {
    if (userRole !== 'Administrador') {
      toast.error('No tienes permisos para generar reportes');
      return;
    }
    setIsReportModalOpen(true);
  };

  const closeReportModal = () => {
    setIsReportModalOpen(false);
    setReportDateFrom('');
    setReportDateTo('');
    setReportFormat('excel');
    setReportStatusFilter('all');
  };

  // Filtrar categorías para el reporte
  const getFilteredCategoriesForReport = () => {
    let filtered = [...categories];

    // Filtrar por estado
    if (reportStatusFilter !== 'all') {
      filtered = filtered.filter(category => 
        reportStatusFilter === 'active' ? category.isActive : !category.isActive
      );
    }

    // Filtrar por fecha de creación
    if (reportDateFrom) {
      filtered = filtered.filter(category => 
        new Date(category.createdDate) >= new Date(reportDateFrom)
      );
    }

    if (reportDateTo) {
      filtered = filtered.filter(category => 
        new Date(category.createdDate) <= new Date(reportDateTo)
      );
    }

    return filtered;
  };

  // Función para generar el reporte
  const generateReport = async () => {
    setIsGeneratingReport(true);
    
    try {
      const reportData = getFilteredCategoriesForReport();
      
      if (reportData.length === 0) {
        toast.error('No hay datos para generar el reporte con los filtros seleccionados');
        setIsGeneratingReport(false);
        return;
      }

      // Simular tiempo de procesamiento
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (reportFormat === 'csv') {
        downloadCSVReport(reportData);
      } else if (reportFormat === 'excel') {
        downloadExcelReport(reportData);
      } else if (reportFormat === 'pdf') {
        downloadPDFReport(reportData);
      }

      toast.success(`Reporte ${reportFormat.toUpperCase()} generado exitosamente`);
      closeReportModal();
    } catch (error) {
      toast.error('Error al generar el reporte');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Función para descargar reporte CSV
  const downloadCSVReport = (data: Category[]) => {
    const headers = ['Nombre', 'Descripción', 'Estado', 'Productos', 'Fecha Creación'];
    const csvContent = [
      headers.join(','),
      ...data.map(category => [
        `"${category.name}"`,
        `"${category.description}"`,
        category.isActive ? 'Activa' : 'Inactiva',
        category.productCount.toString(),
        format(parseISO(category.createdDate), 'dd/MM/yyyy', { locale: es })
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte_categorias_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Función para descargar reporte Excel (simulado como CSV con extensión .xlsx)
  const downloadExcelReport = (data: Category[]) => {
    const headers = ['Nombre', 'Descripción', 'Estado', 'Productos', 'Fecha Creación'];
    const csvContent = [
      headers.join('\t'),
      ...data.map(category => [
        category.name,
        category.description,
        category.isActive ? 'Activa' : 'Inactiva',
        category.productCount.toString(),
        format(parseISO(category.createdDate), 'dd/MM/yyyy', { locale: es })
      ].join('\t'))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte_categorias_${new Date().toISOString().split('T')[0]}.xlsx`;
    link.click();
  };

  // Función para descargar reporte PDF (simulado como texto formateado)
  const downloadPDFReport = (data: Category[]) => {
    const reportContent = `
REPORTE DE CATEGORÍAS - BIONATURAL
Generado el: ${format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}
Total de categorías: ${data.length}

${data.map((category, index) => `
${index + 1}. ${category.name}
   Descripción: ${category.description}
   Estado: ${category.isActive ? 'Activa' : 'Inactiva'}
   Productos: ${category.productCount}
   Fecha de creación: ${format(parseISO(category.createdDate), 'dd/MM/yyyy', { locale: es })}
`).join('\n')}

---
Reporte generado por el Sistema de Gestión Bionatural
`.trim();

    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte_categorias_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
  };

  // Limpiar formulario
  const clearForm = () => {
    setFormData({
      name: '',
      description: '',
      isActive: true
    });
    setSelectedCategory(null);
  };

  // Validar nombre único
  const isNameUnique = (name: string, excludeId?: string) => {
    return !categories.some(cat => 
      cat.name.toLowerCase() === name.toLowerCase() && cat.id !== excludeId
    );
  };

  // Crear categoría
  const handleCreateCategory = () => {
    if (!formData.name.trim()) {
      toast.error('El nombre de la categoría es obligatorio');
      return;
    }

    if (!isNameUnique(formData.name)) {
      toast.error('Ya existe una categoría con este nombre');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('La descripción es obligatoria');
      return;
    }

    const newCategory: Category = {
      id: Date.now().toString(),
      name: formData.name.trim(),
      description: formData.description.trim(),
      isActive: formData.isActive,
      createdDate: new Date().toISOString().split('T')[0],
      updatedDate: new Date().toISOString().split('T')[0],
      productCount: 0,
      totalSales: 0,
      averagePrice: 0,
      lastSaleDate: null
    };

    setCategories(prev => [...prev, newCategory]);
    setCurrentView('list');
    clearForm();
    toast.success(`Categoría "${newCategory.name}" creada exitosamente`);
  };

  // Actualizar categoría
  const handleUpdateCategory = () => {
    if (!selectedCategory || !formData.name.trim()) {
      toast.error('Datos de la categoría incompletos');
      return;
    }

    if (!isNameUnique(formData.name, selectedCategory.id)) {
      toast.error('Ya existe una categoría con este nombre');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('La descripción es obligatoria');
      return;
    }

    setCategories(prev => prev.map(category => 
      category.id === selectedCategory.id 
        ? {
            ...category,
            name: formData.name.trim(),
            description: formData.description.trim(),
            isActive: formData.isActive,
            updatedDate: new Date().toISOString().split('T')[0]
          }
        : category
    ));

    setCurrentView('list');
    clearForm();
    toast.success(`Categoría "${formData.name}" actualizada exitosamente`);
  };

  // Eliminar categoría
  const handleDeleteCategory = (category: Category) => {
    if (category.isActive) {
      toast.error(`No se puede eliminar la categoría "${category.name}" porque está activa. Primero desactívela.`);
      return;
    }

    if (category.productCount > 0) {
      toast.error(`No se puede eliminar la categoría "${category.name}" porque tiene ${category.productCount} productos asociados`);
      return;
    }

    setCategories(prev => prev.filter(cat => cat.id !== category.id));
    setIsDeleteDialogOpen(false);
    setCategoryToDelete(null);
    toast.success(`Categoría "${category.name}" eliminada exitosamente`);
  };

  // Abrir modal de edición
  const openEditModal = (category: Category) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      isActive: category.isActive
    });
    setCurrentView('edit');
  };

  // Ver detalles de la categoría
  const viewCategoryDetails = (category: Category) => {
    setSelectedCategory(category);
    setCurrentView('detail');
  };

  // Cambiar estado de categoría
  const toggleCategoryStatus = (categoryId: string) => {
    setCategories(prev => prev.map(category => 
      category.id === categoryId 
        ? { 
            ...category, 
            isActive: !category.isActive,
            updatedDate: new Date().toISOString().split('T')[0]
          }
        : category
    ));

    const category = categories.find(c => c.id === categoryId);
    if (category) {
      toast.success(`Categoría "${category.name}" ${category.isActive ? 'desactivada' : 'activada'}`);
    }
  };

  // Vista de productos de la categoría
  if (currentView === 'products' && selectedCategory) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver a Categorías
          </Button>
          <div>
            <h2>Productos de "{selectedCategory.name}"</h2>
            <p className="text-muted-foreground">
              Gestión de productos en esta categoría ({filteredCategoryProducts.length} productos)
            </p>
          </div>
        </div>

        {/* Controles de búsqueda y filtros para productos */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar productos por nombre, descripción o SKU..."
                  value={productSearchTerm}
                  onChange={(e) => setProductSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={productStatusFilter} onValueChange={setProductStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="Activo">Activo</SelectItem>
                    <SelectItem value="Inactivo">Inactivo</SelectItem>
                    <SelectItem value="Descontinuado">Descontinuado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabla de productos */}
        <Card>
          <CardHeader>
            <CardTitle>Productos en {selectedCategory.name}</CardTitle>
            <CardDescription>
              Mostrando {paginatedProducts.length} de {filteredCategoryProducts.length} productos
            </CardDescription>
          </CardHeader>
          <CardContent>
            {paginatedProducts.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-2">No hay productos</h3>
                <p className="text-muted-foreground">
                  {productSearchTerm || productStatusFilter !== 'all' 
                    ? 'No se encontraron productos con los filtros aplicados'
                    : 'Esta categoría no tiene productos asignados'
                  }
                </p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Proveedor</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                              {product.image ? (
                                <img 
                                  src={product.image} 
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <ImageIcon className="h-4 w-4 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="font-medium">{product.name}</div>
                              <div className="text-sm text-muted-foreground line-clamp-1">
                                {product.description}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <code className="bg-muted px-2 py-1 rounded text-sm">{product.sku}</code>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                            {product.price.toFixed(2)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={`flex items-center gap-1 ${
                            product.stock < 10 ? 'text-red-600' : 'text-green-600'
                          }`}>
                            <Package2 className="h-4 w-4" />
                            {product.stock}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              product.status === 'Activo' ? 'default' : 
                              product.status === 'Inactivo' ? 'secondary' : 'destructive'
                            }
                          >
                            {product.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{product.supplier}</div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Ver detalles"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {userRole === 'Administrador' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setProductToDelete(product);
                                  setIsDeleteProductDialogOpen(true);
                                }}
                                title="Eliminar producto"
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Paginación de productos */}
                {totalProductPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentProductPage(prev => Math.max(1, prev - 1))}
                      disabled={currentProductPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    
                    {Array.from({ length: totalProductPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={currentProductPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentProductPage(page)}
                        className="w-8 h-8 p-0"
                      >
                        {page}
                      </Button>
                    ))}
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentProductPage(prev => Math.min(totalProductPages, prev + 1))}
                      disabled={currentProductPage === totalProductPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Dialog de confirmación para eliminar producto */}
        <AlertDialog open={isDeleteProductDialogOpen} onOpenChange={setIsDeleteProductDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
              <AlertDialogDescription>
                {productToDelete && (
                  <>
                    Esta acción eliminará permanentemente el producto <strong>"{productToDelete.name}"</strong> de la categoría {selectedCategory.name}.
                    <br /><br />
                    <strong>Esta acción no se puede deshacer.</strong>
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => productToDelete && handleDeleteProduct(productToDelete)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Eliminar Producto
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  // Vista de detalles de la categoría
  if (currentView === 'detail' && selectedCategory) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Detalles de Categoría</h2>
            <p className="text-muted-foreground">Información de "{selectedCategory.name}"</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Información General */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Información General
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <span className="font-medium text-lg">{selectedCategory.name}</span>
                  <Badge 
                    variant={selectedCategory.isActive ? "default" : "secondary"}
                    className="ml-2"
                  >
                    {selectedCategory.isActive ? 'Activa' : 'Inactiva'}
                  </Badge>
                </div>
                <p className="text-muted-foreground text-sm">
                  {selectedCategory.description}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Productos Asociados */}
          <Card>
            <CardHeader>
              <CardTitle>Productos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="text-3xl font-bold text-primary">
                  {selectedCategory.productCount}
                </div>
                <div className="text-sm text-muted-foreground">
                  Productos en esta categoría
                </div>
                {selectedCategory.productCount > 0 && (
                  <Button 
                    variant="outline" 
                    onClick={() => viewCategoryProducts(selectedCategory)}
                    className="w-full"
                  >
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Ver Productos
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Fechas */}
        <Card>
          <CardHeader>
            <CardTitle>Fechas Importantes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="font-medium">Fecha de creación:</span>
                <p className="text-muted-foreground">
                  {format(parseISO(selectedCategory.createdDate), 'dd/MM/yyyy', { locale: es })}
                </p>
              </div>
              <div>
                <span className="font-medium">Última actualización:</span>
                <p className="text-muted-foreground">
                  {format(parseISO(selectedCategory.updatedDate), 'dd/MM/yyyy', { locale: es })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Acciones */}
        <Card>
          <CardHeader>
            <CardTitle>Acciones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Button onClick={() => openEditModal(selectedCategory)}>
                <Edit className="h-4 w-4 mr-2" />
                Editar Categoría
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => toggleCategoryStatus(selectedCategory.id)}
              >
                {selectedCategory.isActive ? 'Desactivar' : 'Activar'}
              </Button>
              
              {!selectedCategory.isActive && selectedCategory.productCount === 0 && (
                <Button 
                  variant="destructive"
                  onClick={() => {
                    setCategoryToDelete(selectedCategory);
                    setIsDeleteDialogOpen(true);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Eliminar
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Vista de creación
  if (currentView === 'create') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Crear Nueva Categoría</h2>
            <p className="text-muted-foreground">Complete la información de la nueva categoría</p>
          </div>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Información de la Categoría</CardTitle>
            <CardDescription>Los campos marcados con * son obligatorios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="create-name">Nombre de la Categoría *</Label>
              <Input
                id="create-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: Tés e Infusiones"
              />
            </div>

            <div>
              <Label htmlFor="create-description">Descripción *</Label>
              <Textarea
                id="create-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Descripción detallada de la categoría..."
                rows={4}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="create-active"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="create-active">Categoría activa</Label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={handleCreateCategory} className="flex-1">
                <Plus className="h-4 w-4 mr-2" />
                Crear Categoría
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

  // Vista de edición
  if (currentView === 'edit' && selectedCategory) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setCurrentView('list')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver al Listado
          </Button>
          <div>
            <h2>Editar Categoría</h2>
            <p className="text-muted-foreground">Modificar información de "{selectedCategory.name}"</p>
          </div>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Información de la Categoría</CardTitle>
            <CardDescription>Los campos marcados con * son obligatorios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Nombre de la Categoría *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="edit-description">Descripción *</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="edit-active"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="edit-active">Categoría activa</Label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={handleUpdateCategory} className="flex-1">
                <Edit className="h-4 w-4 mr-2" />
                Guardar Cambios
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

  // Vista principal - listado de categorías
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Package className="h-6 w-6" />
            Gestión de Categorías
          </h2>
          <p className="text-muted-foreground">
            Administra las categorías de productos ({filteredAndSortedCategories.length} categorías)
          </p>
        </div>
        
        <div className="flex gap-3">
          {userRole === 'Administrador' && (
            <Button 
              variant="outline" 
              onClick={openReportModal}
              className="flex items-center gap-2"
            >
              <FileDown className="h-4 w-4" />
              Generar Reporte
            </Button>
          )}
          
          <Button onClick={() => { clearForm(); setCurrentView('create'); }}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva Categoría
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
                placeholder="Buscar categorías por nombre o descripción..."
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
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="active">Activos</SelectItem>
                  <SelectItem value="inactive">Inactivos</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Nombre</SelectItem>
                  <SelectItem value="created">Fecha creación</SelectItem>
                  <SelectItem value="products">Productos</SelectItem>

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

      {/* Tabla de categorías */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Categorías</CardTitle>
          <CardDescription>
            Mostrando {paginatedCategories.length} de {filteredAndSortedCategories.length} categorías
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-center">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedCategories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={category.isActive}
                        onCheckedChange={() => toggleCategoryStatus(category.id)}
                      />
                      <Badge variant={category.isActive ? "default" : "secondary"}>
                        {category.isActive ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => viewCategoryDetails(category)}
                        title="Ver detalles"
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditModal(category)}
                        title="Editar categoría"
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCategoryToDelete(category);
                          setIsDeleteDialogOpen(true);
                        }}
                        title={category.isActive ? "No se puede eliminar una categoría activa" : category.productCount > 0 ? "No se puede eliminar una categoría con productos" : "Eliminar categoría"}
                        disabled={category.isActive || category.productCount > 0}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                  className="w-8 h-8 p-0"
                >
                  {page}
                </Button>
              ))}
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de confirmación para eliminar categoría */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar categoría?</AlertDialogTitle>
            <AlertDialogDescription>
              {categoryToDelete && categoryToDelete.isActive ? (
                `No se puede eliminar la categoría "${categoryToDelete.name}" porque está activa. Primero debe desactivarla.`
              ) : categoryToDelete && categoryToDelete.productCount > 0 ? (
                `No se puede eliminar la categoría "${categoryToDelete.name}" porque tiene ${categoryToDelete.productCount} productos asociados.`
              ) : (
                categoryToDelete && (
                  <>
                    Esta acción eliminará permanentemente la categoría <strong>"{categoryToDelete.name}"</strong>.
                    <br /><br />
                    <strong>Esta acción no se puede deshacer.</strong>
                  </>
                )
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            {categoryToDelete && !categoryToDelete.isActive && categoryToDelete.productCount === 0 && (
              <AlertDialogAction 
                onClick={() => categoryToDelete && handleDeleteCategory(categoryToDelete)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Eliminar Categoría
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal de Generación de Reportes */}
      <Dialog open={isReportModalOpen} onOpenChange={setIsReportModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileDown className="h-5 w-5" />
              Generar Reporte de Categorías
            </DialogTitle>
            <DialogDescription>
              Configure los parámetros del reporte que desea generar. Los filtros son opcionales.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Filtros de Fecha */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Label className="font-medium">Rango de Fechas (Opcional)</Label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date-from" className="text-sm">Desde</Label>
                  <Input
                    id="date-from"
                    type="date"
                    value={reportDateFrom}
                    onChange={(e) => setReportDateFrom(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="date-to" className="text-sm">Hasta</Label>
                  <Input
                    id="date-to"
                    type="date"
                    value={reportDateTo}
                    onChange={(e) => setReportDateTo(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Filtro de Estado */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Label className="font-medium">Estado de Categorías</Label>
              </div>
              <Select value={reportStatusFilter} onValueChange={setReportStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las categorías</SelectItem>
                  <SelectItem value="active">Solo activas</SelectItem>
                  <SelectItem value="inactive">Solo inactivas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Formato de Exportación */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Download className="h-4 w-4 text-muted-foreground" />
                <Label className="font-medium">Formato de Exportación</Label>
              </div>
              <Select value={reportFormat} onValueChange={(value: any) => setReportFormat(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="excel">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-600 rounded"></div>
                      Excel (.xlsx)
                    </div>
                  </SelectItem>
                  <SelectItem value="pdf">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-600 rounded"></div>
                      PDF (.pdf)
                    </div>
                  </SelectItem>
                  <SelectItem value="csv">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-600 rounded"></div>
                      CSV (.csv)
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Vista Previa de Datos */}
            <div className="space-y-3">
              <Label className="font-medium">Vista Previa</Label>
              <div className="border rounded-lg p-4 bg-muted/30">
                <div className="text-sm text-muted-foreground space-y-1">
                  <p><strong>Categorías a incluir:</strong> {getFilteredCategoriesForReport().length}</p>
                  <p><strong>Campos del reporte:</strong></p>
                  <ul className="list-disc list-inside ml-4 space-y-1">
                    <li>Nombre de la categoría</li>
                    <li>Descripción</li>
                    <li>Estado (Activa/Inactiva)</li>
                    <li>Cantidad de productos asociados</li>
                    <li>Fecha de creación</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeReportModal}>
              Cancelar
            </Button>
            <Button 
              onClick={generateReport}
              disabled={isGeneratingReport || getFilteredCategoriesForReport().length === 0}
              className="min-w-[120px]"
            >
              {isGeneratingReport ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Generando...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Generar Reporte
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}