import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  CreditCard, 
  MapPin, 
  User, 
  Mail, 
  Phone, 
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  Package,
  Truck,
  AlertCircle,
  ShoppingBag,
  Clock
} from 'lucide-react';
import { CartItem } from './ShoppingCartSidebar';

interface CheckoutFlowProps {
  cartItems: CartItem[];
  onClose: () => void;
  onOrderComplete: () => void;
  user: { name: string; email: string; role: string } | null;
  onLogin: (userData: { name: string; email: string; role: string }) => void;
}

interface PickupInfo {
  pickupDate: string;
  pickupTime: string;
  contactPhone: string;
  notes?: string;
}

interface PaymentInfo {
  method: 'efectivo' | 'tarjeta' | 'transferencia';
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
  cardName?: string;
  transferReference?: string;
}

export function CheckoutFlow({ cartItems, onClose, onOrderComplete, user, onLogin }: CheckoutFlowProps) {
  const [currentStep, setCurrentStep] = useState<'login' | 'pickup' | 'payment' | 'confirmation'>('login');
  const [showPassword, setShowPassword] = useState(false);
  
  // Estados del formulario de registro/login
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    isNewUser: false
  });

  // Estados del formulario de retiro
  const [pickupData, setPickupData] = useState<PickupInfo>({
    pickupDate: '',
    pickupTime: '',
    contactPhone: user?.email || '', // Precargar con email del usuario si está disponible
    notes: ''
  });

  // Estados del formulario de pago
  const [paymentData, setPaymentData] = useState<PaymentInfo>({
    method: 'efectivo',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: '',
    transferReference: ''
  });

  // Estados de carga
  const [isProcessing, setIsProcessing] = useState(false);

  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const taxAmount = totalPrice * 0.19; // IVA 19%
  const finalTotal = totalPrice + taxAmount;

  // Si ya hay usuario logueado, salta al paso de retiro
  React.useEffect(() => {
    if (user && currentStep === 'login') {
      setCurrentStep('pickup');
    }
  }, []);

  const handleLogin = async () => {
    if (!loginData.email || !loginData.password) {
      toast.error('Por favor complete todos los campos');
      return;
    }

    if (loginData.isNewUser && (!loginData.name || !loginData.phone)) {
      toast.error('Por favor complete todos los campos para el registro');
      return;
    }

    setIsProcessing(true);
    
    // Simular proceso de login/registro
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const userData = {
      name: loginData.isNewUser ? loginData.name : 'Usuario Cliente',
      email: loginData.email,
      role: 'Cliente'
    };

    onLogin(userData);
    setCurrentStep('pickup');
    setIsProcessing(false);
    
    toast.success(loginData.isNewUser ? 
      '¡Registro exitoso! Continúa con tu compra' : 
      '¡Bienvenido de vuelta!'
    );
  };

  const handlePickupNext = () => {
    if (!pickupData.pickupDate || !pickupData.pickupTime || !pickupData.contactPhone) {
      toast.error('Por favor complete todos los campos obligatorios');
      return;
    }
    setCurrentStep('payment');
  };

  const handlePaymentSubmit = async () => {
    if (paymentData.method === 'tarjeta') {
      if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv || !paymentData.cardName) {
        toast.error('Por favor complete todos los datos de la tarjeta');
        return;
      }
    } else if (paymentData.method === 'transferencia' && !paymentData.transferReference) {
      toast.error('Por favor ingrese el número de referencia de la transferencia');
      return;
    }

    setIsProcessing(true);
    
    // Simular procesamiento de pago y guardar pedido
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Crear el pedido y guardarlo en localStorage
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    const newOrder = {
      id: Date.now().toString(),
      orderNumber,
      clientId: user?.email || '',
      clientName: user?.name || '',
      clientEmail: user?.email || '',
      clientPhone: pickupData.contactPhone,
      orderDate: new Date().toISOString().split('T')[0],
      pickupDate: pickupData.pickupDate,
      pickupTime: pickupData.pickupTime,
      status: 'Pendiente',
      paymentMethod: paymentData.method === 'efectivo' ? 'Efectivo' : paymentData.method === 'tarjeta' ? 'Tarjeta' : 'Transferencia',
      paymentStatus: paymentData.method === 'efectivo' ? 'Pendiente' : 'Pagado',
      subtotal: totalPrice,
      tax: taxAmount,
      discount: 0,
      total: finalTotal,
      items: cartItems.map(item => ({
        id: item.id.toString(),
        productId: item.id.toString(),
        productName: item.name,
        category: item.category,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity
      })),
      pickupLocation: 'Tienda Principal',
      notes: pickupData.notes,
      createdBy: user?.name || '',
      createdDate: new Date().toISOString().split('T')[0],
      updatedDate: new Date().toISOString().split('T')[0]
    };

    // Guardar en localStorage
    const existingOrders = JSON.parse(localStorage.getItem('bionatural_orders') || '[]');
    localStorage.setItem('bionatural_orders', JSON.stringify([...existingOrders, newOrder]));
    
    setCurrentStep('confirmation');
    setIsProcessing(false);
    
    toast.success('¡Pedido confirmado exitosamente!');
  };

  const handleFinalizeOrder = () => {
    onOrderComplete();
    onClose();
    toast.success('¡Pedido realizado exitosamente! Podrás seguir tu pedido desde tu perfil.');
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-8">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Carrito Vacío</h2>
            <p className="text-muted-foreground mb-6">
              No tienes productos en tu carrito
            </p>
            <Button onClick={onClose} className="w-full">
              Explorar Productos
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b p-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Button variant="ghost" onClick={onClose}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-xl font-semibold">Finalizar Compra</h1>
            <p className="text-muted-foreground">
              {cartItems.length} producto{cartItems.length !== 1 ? 's' : ''} • Total: ${finalTotal.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulario Principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Indicador de pasos */}
          <div className="flex items-center gap-4 mb-8">
            {[
              { key: 'login', label: 'Cuenta', icon: User },
              { key: 'pickup', label: 'Retiro', icon: MapPin },
              { key: 'payment', label: 'Pago', icon: CreditCard },
              { key: 'confirmation', label: 'Confirmación', icon: CheckCircle }
            ].map((step, index) => {
              const StepIcon = step.icon;
              const isActive = currentStep === step.key;
              const isCompleted = 
                (currentStep === 'pickup' && step.key === 'login') ||
                (currentStep === 'payment' && ['login', 'pickup'].includes(step.key)) ||
                (currentStep === 'confirmation' && ['login', 'pickup', 'payment'].includes(step.key));
              
              return (
                <div key={step.key} className="flex items-center">
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                    isActive ? 'bg-primary text-primary-foreground' :
                    isCompleted ? 'bg-green-100 text-green-700' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    <StepIcon className="h-4 w-4" />
                    <span className="text-sm font-medium">{step.label}</span>
                  </div>
                  {index < 3 && (
                    <div className={`w-8 h-px mx-2 ${
                      isCompleted ? 'bg-green-300' : 'bg-muted'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Paso 1: Login/Registro */}
          {currentStep === 'login' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Iniciar Sesión o Registrarse
                </CardTitle>
                <CardDescription>
                  Necesitas una cuenta para continuar con tu compra
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs value={loginData.isNewUser ? 'register' : 'login'} onValueChange={(value) => 
                  setLoginData(prev => ({ ...prev, isNewUser: value === 'register' }))
                }>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">Iniciar Sesión</TabsTrigger>
                    <TabsTrigger value="register">Registrarse</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="login" className="space-y-4">
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={loginData.email}
                          onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                          className="pl-10"
                          placeholder="tu@email.com"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="password">Contraseña</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={loginData.password}
                          onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                          className="pl-10 pr-10"
                          placeholder="••••••••"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="register" className="space-y-4">
                    <div>
                      <Label htmlFor="register-name">Nombre completo</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="register-name"
                          value={loginData.name}
                          onChange={(e) => setLoginData(prev => ({ ...prev, name: e.target.value }))}
                          className="pl-10"
                          placeholder="Tu nombre completo"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="register-email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="register-email"
                          type="email"
                          value={loginData.email}
                          onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                          className="pl-10"
                          placeholder="tu@email.com"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="register-phone">Teléfono</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="register-phone"
                          value={loginData.phone}
                          onChange={(e) => setLoginData(prev => ({ ...prev, phone: e.target.value }))}
                          className="pl-10"
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="register-password">Contraseña</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="register-password"
                          type={showPassword ? 'text' : 'password'}
                          value={loginData.password}
                          onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                          className="pl-10 pr-10"
                          placeholder="••••••••"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <Button 
                  onClick={handleLogin} 
                  className="w-full" 
                  size="lg"
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Procesando...' : 
                    loginData.isNewUser ? 'Crear Cuenta y Continuar' : 'Iniciar Sesión'
                  }
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Paso 2: Información de Retiro en Tienda */}
          {currentStep === 'pickup' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Retiro en Tienda
                </CardTitle>
                <CardDescription>
                  Elige cuándo recogerás tu pedido
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="font-medium text-primary mb-1">Bionatural - Tienda Principal</h4>
                      <p className="text-sm text-muted-foreground">
                        Av. Principal #123, Centro<br />
                        Ciudad de México, CDMX 01000
                      </p>
                      <p className="text-sm text-primary mt-2">
                        <Clock className="h-3 w-3 inline mr-1" />
                        Lun-Vie: 8:00 AM - 6:00 PM | Sáb: 8:00 AM - 2:00 PM
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pickupDate">Fecha de retiro *</Label>
                    <Input
                      id="pickupDate"
                      type="date"
                      value={pickupData.pickupDate}
                      onChange={(e) => setPickupData(prev => ({ ...prev, pickupDate: e.target.value }))}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label htmlFor="pickupTime">Hora de retiro *</Label>
                    <Select value={pickupData.pickupTime} onValueChange={(value) => 
                      setPickupData(prev => ({ ...prev, pickupTime: value }))
                    }>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar hora" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="8:00-10:00">8:00 - 10:00 AM</SelectItem>
                        <SelectItem value="10:00-12:00">10:00 - 12:00 PM</SelectItem>
                        <SelectItem value="12:00-14:00">12:00 - 2:00 PM</SelectItem>
                        <SelectItem value="14:00-16:00">2:00 - 4:00 PM</SelectItem>
                        <SelectItem value="16:00-18:00">4:00 - 6:00 PM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="contactPhone">Teléfono de contacto *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="contactPhone"
                      value={pickupData.contactPhone}
                      onChange={(e) => setPickupData(prev => ({ ...prev, contactPhone: e.target.value }))}
                      placeholder="+52 (555) 123-4567"
                      className="pl-10"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Te contactaremos cuando tu pedido esté listo para recoger
                  </p>
                </div>

                <div>
                  <Label htmlFor="notes">Notas adicionales (opcional)</Label>
                  <Textarea
                    id="notes"
                    value={pickupData.notes}
                    onChange={(e) => setPickupData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Ej: Recogerá otra persona, necesito factura, etc."
                    rows={3}
                  />
                </div>

                <Button onClick={handlePickupNext} className="w-full" size="lg">
                  Continuar al Pago
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Paso 3: Información de Pago */}
          {currentStep === 'payment' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Método de Pago
                </CardTitle>
                <CardDescription>
                  Elige cómo quieres pagar tu pedido
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs value={paymentData.method} onValueChange={(value: any) => 
                  setPaymentData(prev => ({ ...prev, method: value }))
                }>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="tarjeta">Tarjeta</TabsTrigger>
                    <TabsTrigger value="transferencia">Transferencia</TabsTrigger>
                    <TabsTrigger value="efectivo">Efectivo</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="tarjeta" className="space-y-4">
                    <div>
                      <Label htmlFor="cardName">Nombre en la tarjeta</Label>
                      <Input
                        id="cardName"
                        value={paymentData.cardName}
                        onChange={(e) => setPaymentData(prev => ({ ...prev, cardName: e.target.value }))}
                        placeholder="Nombre completo"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="cardNumber">Número de tarjeta</Label>
                      <Input
                        id="cardNumber"
                        value={paymentData.cardNumber}
                        onChange={(e) => setPaymentData(prev => ({ ...prev, cardNumber: e.target.value }))}
                        placeholder="1234 5678 9012 3456"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiryDate">Fecha de expiración</Label>
                        <Input
                          id="expiryDate"
                          value={paymentData.expiryDate}
                          onChange={(e) => setPaymentData(prev => ({ ...prev, expiryDate: e.target.value }))}
                          placeholder="MM/AA"
                        />
                      </div>
                      <div>
                        <Label htmlFor="cvv">CVV</Label>
                        <Input
                          id="cvv"
                          value={paymentData.cvv}
                          onChange={(e) => setPaymentData(prev => ({ ...prev, cvv: e.target.value }))}
                          placeholder="123"
                        />
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="transferencia" className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium mb-2">Datos para transferencia:</h4>
                      <p className="text-sm text-muted-foreground mb-1">
                        <strong>Banco:</strong> Banco Nacional
                      </p>
                      <p className="text-sm text-muted-foreground mb-1">
                        <strong>Cuenta:</strong> 1234567890
                      </p>
                      <p className="text-sm text-muted-foreground mb-1">
                        <strong>CLABE:</strong> 123456789012345678
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <strong>Beneficiario:</strong> Bionatural Store
                      </p>
                    </div>
                    
                    <div>
                      <Label htmlFor="transferReference">Número de referencia</Label>
                      <Input
                        id="transferReference"
                        value={paymentData.transferReference}
                        onChange={(e) => setPaymentData(prev => ({ ...prev, transferReference: e.target.value }))}
                        placeholder="Ingresa el número de referencia de tu transferencia"
                      />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="efectivo" className="space-y-4">
                    <div className="p-4 bg-amber-50 rounded-lg flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-amber-800 mb-1">Pago al recoger</h4>
                        <p className="text-sm text-amber-700">
                          Pagarás en efectivo al momento de recoger tu pedido en tienda. Total a pagar: ${finalTotal.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <Button 
                  onClick={handlePaymentSubmit} 
                  className="w-full" 
                  size="lg"
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Procesando Pedido...' : 
                    paymentData.method === 'efectivo' ? 'Confirmar Pedido' : 'Procesar Pago'
                  }
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Paso 4: Confirmación */}
          {currentStep === 'confirmation' && (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-semibold mb-2">¡Pedido Confirmado!</h2>
                <p className="text-muted-foreground mb-6">
                  Tu pedido ha sido procesado exitosamente y estará listo para recoger pronto.
                </p>
                
                <div className="bg-muted/30 rounded-lg p-4 mb-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Número de pedido:</span>
                    <span className="font-mono">ORD-{Date.now().toString().slice(-6)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Método de pago:</span>
                    <span className="capitalize">
                      {paymentData.method === 'tarjeta' ? 'Tarjeta de crédito' :
                       paymentData.method === 'transferencia' ? 'Transferencia bancaria' : 'Efectivo al recoger'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Retiro programado:</span>
                    <span>{pickupData.pickupDate} | {pickupData.pickupTime}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Lugar de retiro:</span>
                    <span>Tienda Principal</span>
                  </div>
                </div>

                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 mb-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
                    <div className="text-sm text-left">
                      <p className="font-medium text-primary mb-1">Instrucciones para el retiro:</p>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Te contactaremos cuando tu pedido esté listo</li>
                        <li>Presenta tu número de pedido al recoger</li>
                        <li>Trae identificación oficial</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <Button onClick={handleFinalizeOrder} className="w-full" size="lg">
                  <Package className="h-4 w-4 mr-2" />
                  Ver Mis Pedidos
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Resumen del Pedido */}
        <div className="space-y-6">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Resumen del Pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Productos */}
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-12 h-12 rounded overflow-hidden flex-shrink-0">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{item.name}</h4>
                      <p className="text-xs text-muted-foreground">{item.category}</p>
                      <div className="flex justify-between text-sm mt-1">
                        <span>Cantidad: {item.quantity}</span>
                        <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Totales */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Retiro en tienda</span>
                  <span className="text-green-600">Gratis</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>IVA (19%)</span>
                  <span>${taxAmount.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>${finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Beneficios */}
              <div className="pt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <MapPin className="h-4 w-4" />
                  <span>Retiro gratis en tienda</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <Package className="h-4 w-4" />
                  <span>Garantía de 30 días</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-purple-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Productos 100% naturales</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}