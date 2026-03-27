import React, { useState } from 'react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from './components/ui/sidebar';
import { ProductManagement } from './features/products/pages/ProductManagementPage';
import { UserManagement } from './features/users/pages/UserManagementPage';
import { EmployeeManagement } from './features/users/pages/EmployeeManagementPage';
import { ReportsAnalytics } from './features/reports/pages/ReportsAnalyticsPage';
import { RoleManagement } from './features/users/pages/RoleManagementPage';
import { ProviderManagement } from './features/providers/pages/ProviderManagementPage';
import { CategoryManagement } from './features/categories/pages/CategoryManagementPage';
import { PurchaseManagement } from './features/purchases/pages/PurchaseManagementPage';
import { ClientManagement } from './features/clients/pages/ClientManagementPage';
import { OrderManagement } from './features/orders/pages/OrderManagementPage';
import { SalesManagement } from './features/sales/pages/SalesManagementPage';

import { AuthLogin } from './features/auth/pages/LoginPage';
import { AppHeader } from './features/dashboard/pages/DashboardPage';
import { ShoppingCartSidebar, CartItem } from './features/system/pages/ShoppingCartSidebarPage';
import { UserProfilePanel } from './features/system/pages/UserProfilePanelPage';
import { UserSidebar } from './features/system/pages/UserSidebarPage';
import { ClientProfile } from './features/clients/pages/ClientProfilePage';
import { ClientNotifications } from './features/clients/pages/ClientNotificationsPage';
import { ClientPaymentMethods } from './features/clients/pages/ClientPaymentMethodsPage';
import { ClientOrders } from './features/clients/pages/ClientOrdersPage';
import { ProductDetailModal } from './features/products/pages/ProductDetailPage';
import { CheckoutFlow } from './features/checkout/pages/CheckoutPage';
import { Footer } from './features/system/pages/FooterPage';
import { SIDEBAR_ITEMS } from './routes';

import { toast } from 'sonner';
import { 
  Leaf, 
  Home, 
  ShoppingCart, 
  Users, 
  Package, 
  Truck, 
  BarChart3, 
  User,
  Building2,
  FileText,
  ShoppingBag,
  Calendar,
  TrendingUp,
  Star,
  MapPin,
  Phone,
  Mail,
  Search,
  ArrowLeft,
  ChevronDown,
  TrendingDown,
  AlertTriangle,
  Clock,
  Repeat,
  Crown,
  UserCheck,
  DollarSign,
  Briefcase
} from 'lucide-react';
import { Toaster } from './components/ui/sonner';
import { Input } from './components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { usePersistedState, STORAGE_KEYS } from './shared/utils/storage';

// Interface para productos unificada
interface UnifiedProduct {
  id: string | number;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  stock: number;
  status?: 'Activo' | 'Inactivo' | 'Descontinuado';
  sku?: string;
  supplier?: string;
  technicalSheet?: string;
  cost?: number;
  margin?: number;
  weight?: number;
  barcode?: string;
  minStock?: number;
  isActive?: boolean;
  createdDate?: string;
  updatedDate?: string;
  totalSales?: number;
  lastSaleDate?: string | null;
}

const INITIAL_NATURISTA_PRODUCTS: UnifiedProduct[] = [
  {
    id: '1',
    name: 'Té Verde Orgánico',
    description: 'Té verde premium con propiedades antioxidantes naturales',
    price: 25.00,
    image: 'https://images.unsplash.com/photo-1728977627308-1100ae430cef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZXJiYWwlMjB0ZWElMjBzdXBwbGVtZW50c3xlbnwxfHx8fDE3NTUzNjE3MjB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Tés e Infusiones',
    stock: 45,
    status: 'Activo',
    sku: 'TV-001'
  },
  {
    id: '2',
    name: 'Aceites Esenciales Lavanda',
    description: 'Aceite esencial puro de lavanda para relajación y bienestar',
    price: 35.00,
    image: 'https://images.unsplash.com/photo-1608571424266-edeb9bbefdec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlc3NlbnRpYWwlMjBvaWxzJTIwbmF0dXJhbHxlbnwxfHx8fDE3NTUzNjE3MjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Aceites Esenciales',
    stock: 32,
    status: 'Activo',
    sku: 'AE-002'
  },
  {
    id: '3',
    name: 'Hierba de San Juan',
    description: 'Suplemento natural para el bienestar emocional',
    price: 18.50,
    image: 'https://images.unsplash.com/photo-1650964336695-448cc983e700?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYXR1cmFsJTIwaGVyYnMlMjBwbGFudHN8ZW58MXx8fHwxNzU1MzYxNzE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Hierbas Medicinales',
    stock: 28,
    status: 'Activo',
    sku: 'HM-003'
  },
  {
    id: '4',
    name: 'Suplementos Naturales Mix',
    description: 'Mezcla de vitaminas y minerales naturales',
    price: 42.00,
    image: 'https://images.unsplash.com/photo-1582008104926-f3048e757d27?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwbmF0dXJhbCUyMHByb2R1Y3RzfGVufDF8fHx8MTc1NTI5MjY0Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Suplementos',
    stock: 15,
    status: 'Activo',
    sku: 'SU-004'
  },
  {
    id: '5',
    name: 'Cúrcuma Orgánica en Polvo',
    description: 'Potente antiinflamatorio natural con propiedades terapéuticas',
    price: 28.00,
    image: 'https://images.unsplash.com/photo-1606940743881-b33f4b04d661?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0dXJtZXJpYyUyMG5hdHVyYWwlMjBzdXBwbGVtZW50c3xlbnwxfHx8fDE3NTU2MjY2NzF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Superalimentos',
    stock: 38,
    status: 'Activo',
    sku: 'SF-005'
  },

];

// Sidebar items are loaded from src/routes.tsx

type ClientView = 'store' | 'profile' | 'notifications' | 'payments' | 'checkout' | 'orders';

export default function App() {
  const [currentView, setCurrentView] = useState('home');
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isUserSidebarOpen, setIsUserSidebarOpen] = useState(false);
  const [clientView, setClientView] = useState<ClientView>('store');
  
  // Estado global de productos que se sincroniza entre ProductManagement y la tienda usando localStorage
  const getInitialProducts = (): UnifiedProduct[] => {
    // Convertir productos iniciales al formato completo
    return INITIAL_NATURISTA_PRODUCTS.map(product => ({
      ...product,
      minStock: 5,
      isActive: true,
      createdDate: '2023-01-01',
      updatedDate: new Date().toISOString().split('T')[0],
      totalSales: Math.floor(Math.random() * 200) + 50,
      lastSaleDate: new Date().toISOString().split('T')[0],
      cost: product.price * 0.6, // 40% de margen estimado
      margin: 40,
      weight: 100,
      barcode: `${product.id}000000000${product.id}`.slice(0, 13),
      supplier: 'Proveedor Natural S.A.'
    }));
  };
  
  const [globalProducts, setGlobalProducts] = usePersistedState<UnifiedProduct[]>(
    STORAGE_KEYS.PRODUCTS,
    getInitialProducts()
  );

  // Funciones para manejar productos globales
  const addGlobalProduct = (product: UnifiedProduct) => {
    console.log('=== addGlobalProduct LLAMADO ===');
    console.log('Producto a agregar:', product);
    console.log('Productos actuales:', globalProducts.length);
    setGlobalProducts(prev => {
      const updated = [...prev, product];
      console.log('Productos después de agregar:', updated.length);
      console.log('Último producto agregado:', updated[updated.length - 1].name);
      return updated;
    });
  };

  const updateGlobalProduct = (product: UnifiedProduct) => {
    console.log('updateGlobalProduct llamado con:', product);
    setGlobalProducts(prev => prev.map(p => p.id === product.id ? product : p));
  };

  const deleteGlobalProduct = (productId: string) => {
    console.log('deleteGlobalProduct llamado con ID:', productId);
    setGlobalProducts(prev => prev.filter(p => p.id !== productId));
  };

  // Filtrar solo productos activos para la tienda
  const activeProducts = globalProducts.filter(product => 
    product.status === 'Activo' && product.isActive !== false && product.stock > 0
  );

  const handleLogin = (userData: { name: string; email: string; role: string }) => {
    setUser(userData);
    toast.success(`¡Bienvenido ${userData.name}!`);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('home');
    setCartItems([]);
    setIsProfileOpen(false);
    setIsUserSidebarOpen(false);
    setClientView('store');
    toast.success('Sesión cerrada correctamente');
  };

  // Cart functions - Compatible with modal quantity
  const addToCart = (product: UnifiedProduct, quantity = 1) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === product.id);
      if (existingItem) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prev, {
          id: product.id as number,
          name: product.name,
          price: product.price,
          image: product.image || '',
          quantity: quantity,
          category: product.category
        }];
      }
    });
    
    if (quantity === 1) {
      toast.success(`${product.name} agregado al carrito`);
    } else {
      toast.success(`${product.name} (${quantity}x) agregado al carrito`);
    }
  };

  const updateCartQuantity = (id: number, quantity: number) => {
    setCartItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (id: number) => {
    const item = cartItems.find(item => item.id === id);
    setCartItems(prev => prev.filter(item => item.id !== id));
    if (item) {
      toast.success(`${item.name} eliminado del carrito`);
    }
  };

  const clearCart = () => {
    setCartItems([]);
    toast.success('Carrito vaciado');
  };

  const handleCheckout = () => {
    setClientView('checkout');
  };

  const handleOrderComplete = () => {
    setCartItems([]);
    setClientView('orders');
  };

  const cartItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Filter sidebar items based on user role
  const filteredSidebarItems = user ? SIDEBAR_ITEMS.filter(item => 
    item.roles.includes(user.role)
  ) : [];

  // Check if user has access to current view
  const hasAccessToView = (viewId: string) => {
    if (!user) return false;
    const item = SIDEBAR_ITEMS.find(item => item.id === viewId);
    return item ? item.roles.includes(user.role) : false;
  };

  // Redirect if user doesn't have access to current view
  React.useEffect(() => {
    if (user && !hasAccessToView(currentView)) {
      setCurrentView('home');
    }
  }, [user, currentView]);

  // Helper function to get user initials
  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  // Show login screen if user is not authenticated
  if (!user) {
    return <AuthLogin onLogin={handleLogin} />;
  }

  // Cliente view - different sections
  if (user?.role === 'Cliente') {
    switch (clientView) {
      case 'profile':
        return (
          <ClientProfile 
            user={user} 
            onBack={() => setClientView('store')} 
            onLogout={handleLogout}
          />
        );
      
      case 'notifications':
        return (
          <ClientNotifications 
            user={user} 
            onBack={() => setClientView('store')} 
          />
        );
      
      case 'payments':
        return (
          <ClientPaymentMethods 
            user={user} 
            onBack={() => setClientView('store')} 
          />
        );
      
      case 'checkout':
        return (
          <CheckoutFlow
            cartItems={cartItems}
            onClose={() => setClientView('store')}
            onOrderComplete={handleOrderComplete}
            user={user}
            onLogin={handleLogin}
          />
        );
      
      case 'orders':
        return (
          <ClientOrders
            user={user}
            onBack={() => setClientView('store')}
          />
        );
      
      case 'store':
      default:
        return (
          <div className="min-h-screen bg-background">
            <div className="border-b p-4 bg-background">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Leaf className="h-6 w-6 text-primary" />
                  <h1>Bionatural - Tienda Online</h1>
                </div>
                <div className="flex items-center gap-3">
                  {/* Shopping Cart */}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="relative"
                    onClick={() => setIsCartOpen(true)}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {cartItemsCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {cartItemsCount}
                      </span>
                    )}
                  </Button>

                  {/* User Menu Button */}
                  <Button 
                    variant="ghost" 
                    className="flex items-center gap-2 p-2 relative hover:bg-accent/50 transition-colors duration-200 rounded-lg"
                    onClick={() => setIsUserSidebarOpen(true)}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="" alt={user.name} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {getUserInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left hidden md:block">
                      <div className="text-sm font-medium">{user.name}</div>
                      <div className="text-xs text-muted-foreground">Cliente</div>
                    </div>
                    <ChevronDown className="h-4 w-4 transition-transform duration-200" />
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <ClientStorefront products={activeProducts} onAddToCart={addToCart} />
            </div>

            {/* Footer */}
            <Footer />

            {/* Shopping Cart Sidebar */}
            <ShoppingCartSidebar
              isOpen={isCartOpen}
              onClose={() => setIsCartOpen(false)}
              cartItems={cartItems}
              onUpdateQuantity={updateCartQuantity}
              onRemoveItem={removeFromCart}
              onClearCart={clearCart}
              onCheckout={handleCheckout}
            />

            {/* User Sidebar for Client */}
            <UserSidebar
              isOpen={isUserSidebarOpen}
              onClose={() => setIsUserSidebarOpen(false)}
              user={user}
              onLogout={handleLogout}
              onProfileOpen={() => {
                setIsUserSidebarOpen(false);
                setClientView('profile');
              }}
              onNotificationsOpen={() => {
                setIsUserSidebarOpen(false);
                setClientView('notifications');
              }}
              onPaymentMethodsOpen={() => {
                setIsUserSidebarOpen(false);
                setClientView('payments');
              }}
              onOrdersOpen={() => {
                setIsUserSidebarOpen(false);
                setClientView('orders');
              }}
            />
            

            
            {/* Toast Notifications */}
            <Toaster />
          </div>
        );
    }
  }

  // Show profile panel if requested (for other roles)
  if (isProfileOpen) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b p-4 bg-background">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex items-center gap-2">
              <Leaf className="h-6 w-6 text-primary" />
              <h1>Perfil de Usuario</h1>
            </div>
            <Button variant="outline" onClick={() => setIsProfileOpen(false)}>
              Volver al Sistema
            </Button>
          </div>
        </div>
        <UserProfilePanel user={user} onLogout={handleLogout} />
      </div>
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return <HomeView products={activeProducts} onAddToCart={addToCart} />;
      case 'dashboard':
      case 'reports':
        return <DashboardReportsView />;
      case 'users':
        return <UsersView />;
      case 'employees':
        return <EmployeesView />;
      case 'roles':
        return <RolesView />;
      case 'providers':
        return <ProvidersView />;
      case 'products':
        return <ProductsView 
          products={globalProducts}
          onAddProduct={addGlobalProduct}
          onUpdateProduct={updateGlobalProduct}
          onDeleteProduct={deleteGlobalProduct}
        />;
      case 'categories':
        return <CategoriesView user={user} />;
      case 'purchases':
        return <PurchasesView user={user} />;
      case 'clients':
        return <ClientsView />;
      case 'orders':
        return <OrdersView />;
      case 'sales':
        return <SalesView />;
      default:
        return <HomeView products={activeProducts} onAddToCart={addToCart} />;
    }
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="flex items-center gap-2 mb-4">
                <Leaf className="h-6 w-6 text-primary" />
                <span>Bionatural</span>
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {filteredSidebarItems.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => setCurrentView(item.id)}
                        isActive={currentView === item.id}
                        className="w-full"
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        
        <main className="flex-1 overflow-auto">
          <AppHeader 
            user={user} 
            onLogout={handleLogout}
            cartItemsCount={cartItemsCount}
            onCartOpen={() => setIsCartOpen(true)}
            onUserSidebarOpen={() => setIsUserSidebarOpen(true)}
          />
          <div className="p-6">
            {renderContent()}
          </div>
          
          {/* Footer */}
          <Footer />
        </main>

        {/* Shopping Cart Sidebar */}
        <ShoppingCartSidebar
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cartItems={cartItems}
          onUpdateQuantity={updateCartQuantity}
          onRemoveItem={removeFromCart}
          onClearCart={clearCart}
          onCheckout={handleCheckout}
        />

        {/* User Sidebar for other roles */}
        <UserSidebar
          isOpen={isUserSidebarOpen}
          onClose={() => setIsUserSidebarOpen(false)}
          user={user}
          onLogout={handleLogout}
          onProfileOpen={() => {
            setIsUserSidebarOpen(false);
            setIsProfileOpen(true);
          }}
        />
      </div>
      

      
      {/* Toast Notifications */}
      <Toaster />
    </SidebarProvider>
  );
}

function HomeView({ products, onAddToCart }: { 
  products: UnifiedProduct[];
  onAddToCart: (product: UnifiedProduct) => void;
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<UnifiedProduct | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];
  
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleProductClick = (product: UnifiedProduct) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const closeProductModal = () => {
    setIsProductModalOpen(false);
    setSelectedProduct(null);
  };

  return (
    <div className="space-y-6">
      {/* Hero Section with Natural Background */}
      <div className="relative overflow-hidden rounded-lg h-[400px] flex items-center justify-center">
        {/* Background Image */}
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1705083649602-03c5fbae2e89?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYXR1cmFsJTIwd2VsbG5lc3MlMjBoZXJicyUyMHBsYW50c3xlbnwxfHx8fDE3NTU4MDQ0NTN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Hierbas y plantas naturales"
            className="w-full h-full object-cover"
          />
          {/* Dark overlay for better text readability */}
          <div className="absolute inset-0 bg-black/40"></div>
          {/* Gradient overlay for natural effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-secondary/20"></div>
        </div>
        
        {/* Content */}
        <div className="relative z-10 text-center text-white px-6 max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Leaf className="h-8 w-8 text-white" />
            <h1 className="text-white text-3xl lg:text-4xl font-bold">¡Bienvenido a tu Tienda Bionatural!</h1>
          </div>
          <p className="text-lg lg:text-xl text-white/90 leading-relaxed">
            Explora nuestra selección de productos naturales cuidadosamente seleccionados para tu bienestar. 
            Encuentra hierbas medicinales, aceites esenciales y suplementos orgánicos de la más alta calidad.
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {categories.filter(c => c !== 'all').map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2>Productos Disponibles ({filteredProducts.length})</h2>
          <Badge variant="outline">
            {filteredProducts.length} productos encontrados
          </Badge>
        </div>
        
        {filteredProducts.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium mb-2">No se encontraron productos</h3>
              <p className="text-muted-foreground">
                Intenta ajustar tus filtros de búsqueda
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {filteredProducts.map((product) => (
              <Card 
                key={product.id} 
                className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-[1.02] cursor-pointer group"
                onClick={() => handleProductClick(product)}
              >
                <div className="aspect-square overflow-hidden relative">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge variant="secondary" className="text-xs font-semibold">
                      ${product.price}
                    </Badge>
                  </div>
                  <div className="absolute top-2 left-2">
                    <Badge 
                      variant={product.stock < 10 ? "destructive" : "default"} 
                      className="text-xs"
                    >
                      {product.stock < 10 ? `¡${product.stock} left!` : `${product.stock} disponibles`}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-3">
                  <div className="space-y-2">
                    <div>
                      <h3 className="font-medium text-sm line-clamp-2 leading-tight min-h-[2.5rem]">{product.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-tight mt-1">
                        {product.description}
                      </p>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <Badge variant="outline" className="text-xs truncate max-w-[80px]">
                        {product.category}
                      </Badge>
                      <div className={`text-xs flex items-center gap-1 ${
                        product.stock < 10 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        <Package className="h-3 w-3" />
                        {product.stock}
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full h-8 text-xs font-medium" 
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(product);
                      }}
                      disabled={product.stock === 0}
                    >
                      {product.stock === 0 ? (
                        <>
                          <Package className="h-3 w-3 mr-1" />
                          Agotado
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-3 w-3 mr-1" />
                          Agregar al Carrito
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Benefits Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <Card className="text-center p-4">
          <div className="flex justify-center mb-3">
            <div className="p-2 bg-primary/10 rounded-full">
              <Leaf className="h-6 w-6 text-primary" />
            </div>
          </div>
          <h3 className="font-semibold mb-2 text-sm">100% Natural</h3>
          <p className="text-xs text-muted-foreground">
            Todos nuestros productos son naturales y orgánicos, sin químicos añadidos.
          </p>
        </Card>

        <Card className="text-center p-4">
          <div className="flex justify-center mb-3">
            <div className="p-2 bg-secondary/10 rounded-full">
              <Star className="h-6 w-6 text-secondary" />
            </div>
          </div>
          <h3 className="font-semibold mb-2 text-sm">Calidad Premium</h3>
          <p className="text-xs text-muted-foreground">
            Seleccionamos cuidadosamente cada producto para garantizar la mejor calidad.
          </p>
        </Card>

        <Card className="text-center p-4">
          <div className="flex justify-center mb-3">
            <div className="p-2 bg-green-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h3 className="font-semibold mb-2 text-sm">Bienestar Integral</h3>
          <p className="text-xs text-muted-foreground">
            Productos diseñados para mejorar tu salud y bienestar de forma natural.
          </p>
        </Card>
      </div>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isProductModalOpen}
        onClose={closeProductModal}
        onAddToCart={onAddToCart}
      />
    </div>
  );
}

function DashboardReportsView() {
  return (
    <div className="space-y-6">
      <ReportsAnalytics />
    </div>
  );
}

// Placeholder views for other sections
function UsersView() {
  return (
    <div className="space-y-6">
      <h2>Gestión de Usuarios</h2>
      <UserManagement />
    </div>
  );
}

function EmployeesView() {
  return (
    <div className="space-y-6">
      <EmployeeManagement />
    </div>
  );
}

function RolesView() {
  return (
    <div className="space-y-6">
      <RoleManagement />
    </div>
  );
}

function ProvidersView() {
  return (
    <div className="space-y-6">
      <ProviderManagement />
    </div>
  );
}

function ProductsView({ 
  products, 
  onAddProduct, 
  onUpdateProduct, 
  onDeleteProduct 
}: { 
  products: UnifiedProduct[];
  onAddProduct: (product: UnifiedProduct) => void;
  onUpdateProduct: (product: UnifiedProduct) => void;
  onDeleteProduct: (productId: string) => void;
}) {
  return (
    <div className="space-y-6">
      <h2>Gestión de Productos</h2>
      <ProductManagement 
        products={products}
        onAddProduct={onAddProduct}
        onUpdateProduct={onUpdateProduct}
        onDeleteProduct={onDeleteProduct}
      />
    </div>
  );
}

function CategoriesView({ user }: { user: { name: string; email: string; role: string } | null }) {
  return (
    <div className="space-y-6">
      <CategoryManagement userRole={user?.role} />
    </div>
  );
}

function PurchasesView({ user }: { user: { name: string; email: string; role: string } | null }) {
  return (
    <div className="space-y-6">
      <PurchaseManagement userRole={user?.role} />
    </div>
  );
}

function ClientsView() {
  return (
    <div className="space-y-6">
      <ClientManagement />
    </div>
  );
}

function OrdersView() {
  return (
    <div className="space-y-6">
      <OrderManagement />
    </div>
  );
}

function SalesView() {
  return (
    <div className="space-y-6">
      <SalesManagement />
    </div>
  );
}

function ClientStorefront({ products, onAddToCart }: { 
  products: UnifiedProduct[];
  onAddToCart: (product: UnifiedProduct) => void;
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<UnifiedProduct | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];
  
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleProductClick = (product: UnifiedProduct) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const closeProductModal = () => {
    setIsProductModalOpen(false);
    setSelectedProduct(null);
  };

  return (
    <div className="space-y-6">
      {/* Hero Section with Natural Background */}
      <div className="relative overflow-hidden rounded-lg h-[400px] flex items-center justify-center">
        {/* Background Image */}
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1705083649602-03c5fbae2e89?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYXR1cmFsJTIwd2VsbG5lc3MlMjBoZXJicyUyMHBsYW50c3xlbnwxfHx8fDE3NTU4MDQ0NTN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Hierbas y plantas naturales"
            className="w-full h-full object-cover"
          />
          {/* Dark overlay for better text readability */}
          <div className="absolute inset-0 bg-black/40"></div>
          {/* Gradient overlay for natural effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-secondary/20"></div>
        </div>
        
        {/* Content */}
        <div className="relative z-10 text-center text-white px-6 max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Leaf className="h-8 w-8 text-white" />
            <h1 className="text-white text-3xl lg:text-4xl font-bold">¡Bienvenido a tu Tienda Bionatural!</h1>
          </div>
          <p className="text-lg lg:text-xl text-white/90 leading-relaxed">
            Explora nuestra selección de productos naturales cuidadosamente seleccionados para tu bienestar. 
            Encuentra hierbas medicinales, aceites esenciales y suplementos orgánicos de la más alta calidad.
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {categories.filter(c => c !== 'all').map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2>Productos Disponibles ({filteredProducts.length})</h2>
          <Badge variant="outline">
            {filteredProducts.length} productos encontrados
          </Badge>
        </div>
        
        {filteredProducts.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium mb-2">No se encontraron productos</h3>
              <p className="text-muted-foreground">
                Intenta ajustar tus filtros de búsqueda
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {filteredProducts.map((product) => (
              <Card 
                key={product.id} 
                className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-[1.02] cursor-pointer group"
                onClick={() => handleProductClick(product)}
              >
                <div className="aspect-square overflow-hidden relative">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge variant="secondary" className="text-xs font-semibold">
                      ${product.price}
                    </Badge>
                  </div>
                  <div className="absolute top-2 left-2">
                    <Badge 
                      variant={product.stock < 10 ? "destructive" : "default"} 
                      className="text-xs"
                    >
                      {product.stock < 10 ? `¡${product.stock} left!` : `${product.stock} disponibles`}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-3">
                  <div className="space-y-2">
                    <div>
                      <h3 className="font-medium text-sm line-clamp-2 leading-tight min-h-[2.5rem]">{product.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-tight mt-1">
                        {product.description}
                      </p>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <Badge variant="outline" className="text-xs truncate max-w-[80px]">
                        {product.category}
                      </Badge>
                      <div className={`text-xs flex items-center gap-1 ${
                        product.stock < 10 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        <Package className="h-3 w-3" />
                        {product.stock}
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full h-8 text-xs font-medium" 
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(product);
                      }}
                      disabled={product.stock === 0}
                    >
                      {product.stock === 0 ? (
                        <>
                          <Package className="h-3 w-3 mr-1" />
                          Agotado
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-3 w-3 mr-1" />
                          Agregar al Carrito
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Benefits Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <Card className="text-center p-4">
          <div className="flex justify-center mb-3">
            <div className="p-2 bg-primary/10 rounded-full">
              <Leaf className="h-6 w-6 text-primary" />
            </div>
          </div>
          <h3 className="font-semibold mb-2 text-sm">100% Natural</h3>
          <p className="text-xs text-muted-foreground">
            Todos nuestros productos son naturales y orgánicos, sin químicos añadidos.
          </p>
        </Card>

        <Card className="text-center p-4">
          <div className="flex justify-center mb-3">
            <div className="p-2 bg-secondary/10 rounded-full">
              <Star className="h-6 w-6 text-secondary" />
            </div>
          </div>
          <h3 className="font-semibold mb-2 text-sm">Calidad Premium</h3>
          <p className="text-xs text-muted-foreground">
            Seleccionamos cuidadosamente cada producto para garantizar la mejor calidad.
          </p>
        </Card>

        <Card className="text-center p-4">
          <div className="flex justify-center mb-3">
            <div className="p-2 bg-green-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h3 className="font-semibold mb-2 text-sm">Bienestar Integral</h3>
          <p className="text-xs text-muted-foreground">
            Productos diseñados para mejorar tu salud y bienestar de forma natural.
          </p>
        </Card>
      </div>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isProductModalOpen}
        onClose={closeProductModal}
        onAddToCart={onAddToCart}
      />
    </div>
  );
}