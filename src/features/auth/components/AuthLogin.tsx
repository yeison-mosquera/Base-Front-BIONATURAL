import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { toast } from 'sonner';
import { Leaf, Mail, Lock, User, Phone, MapPin, UserPlus, ArrowLeft, KeyRound, CheckCircle, CreditCard, FileText } from 'lucide-react';

interface AuthLoginProps {
  onLogin: (userData: { name: string; email: string; role: string }) => void;
}

type AuthView = 'login' | 'recover-password' | 'recovery-sent';

export function AuthLogin({ onLogin }: AuthLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<AuthView>('login');
  
  // Estados para recuperar contraseña
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [isRecoveryLoading, setIsRecoveryLoading] = useState(false);
  
  // Estados del formulario de registro de cliente
  const [registerForm, setRegisterForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    documentType: 'CC',
    documentNumber: '',
    password: '',
    confirmPassword: ''
  });

  // Usuarios de prueba para diferentes roles
  const testUsers = [
    { email: 'admin@naturista.com', password: 'admin123', name: 'Ana García', role: 'Administrador' },
    { email: 'vendedor@naturista.com', password: 'vendedor123', name: 'Carlos Mendoza', role: 'Vendedor' },
    { email: 'bodega@naturista.com', password: 'bodega123', name: 'María López', role: 'Bodega' },
    { email: 'contador@naturista.com', password: 'contador123', name: 'Roberto Silva', role: 'Contador' },
    { email: 'cliente@naturista.com', password: 'cliente123', name: 'Laura Jiménez', role: 'Cliente' }
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simular delay de autenticación
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Buscar usuario en los datos de prueba
    const user = testUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
      onLogin({
        name: user.name,
        email: user.email,
        role: user.role
      });
    } else {
      toast.error('Credenciales incorrectas. Intenta con las cuentas de prueba.');
    }
    
    setIsLoading(false);
  };

  const handleClientRegister = async () => {
    // Validaciones
    if (!registerForm.firstName.trim() || !registerForm.lastName.trim() || !registerForm.email.trim() || !registerForm.password.trim()) {
      toast.error('Por favor complete todos los campos obligatorios');
      return;
    }

    if (!registerForm.documentType || !registerForm.documentNumber.trim()) {
      toast.error('Por favor complete el tipo y número de documento');
      return;
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }

    if (registerForm.password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    // Verificar si el email ya existe
    const existingUser = testUsers.find(u => u.email === registerForm.email);
    if (existingUser) {
      toast.error('Este email ya está registrado');
      return;
    }

    // Simular registro
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Registrar y loguear automáticamente como cliente
    onLogin({
      name: `${registerForm.firstName} ${registerForm.lastName}`,
      email: registerForm.email,
      role: 'Cliente'
    });

    toast.success('¡Cuenta creada exitosamente! Bienvenido como cliente.');
    setIsRegisterModalOpen(false);
  };

  const clearRegisterForm = () => {
    setRegisterForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      documentType: 'CC',
      documentNumber: '',
      password: '',
      confirmPassword: ''
    });
  };

  const handlePasswordRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!recoveryEmail.trim()) {
      toast.error('Por favor ingresa tu email');
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recoveryEmail)) {
      toast.error('Por favor ingresa un email válido');
      return;
    }

    setIsRecoveryLoading(true);

    try {
      // Simular llamada a API
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Verificar si el email existe en la base de datos de prueba
      const userExists = testUsers.find(u => u.email === recoveryEmail);
      
      if (!userExists) {
        // En un sistema real, por seguridad no revelarías si el email existe o no
        // Pero para esta demo, mostramos el mensaje de error
        toast.error('No encontramos una cuenta asociada a este email');
        setIsRecoveryLoading(false);
        return;
      }

      // Éxito - proceder a la vista de confirmación
      setCurrentView('recovery-sent');
      toast.success(`Email de recuperación enviado a ${recoveryEmail}`);
      
    } catch (error) {
      toast.error('Error al enviar el email. Intenta nuevamente.');
    } finally {
      setIsRecoveryLoading(false);
    }
  };

  const resetRecoveryForm = () => {
    setRecoveryEmail('');
    setCurrentView('login');
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'recover-password':
        return (
          <Card className="border-0 shadow-lg">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <KeyRound className="h-5 w-5" />
                Recuperar Contraseña
              </CardTitle>
              <CardDescription>
                Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordRecovery} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="recovery-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="recovery-email"
                      type="email"
                      placeholder="tu@email.com"
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isRecoveryLoading}>
                  {isRecoveryLoading ? 'Enviando...' : 'Enviar Enlace de Recuperación'}
                </Button>
              </form>

              <div className="text-center mt-6">
                <Button 
                  variant="link" 
                  className="text-sm text-muted-foreground hover:text-primary p-0 h-auto"
                  onClick={resetRecoveryForm}
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Volver al inicio de sesión
                </Button>
              </div>

              {/* Información de cuentas de prueba para recuperación */}
              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <h4 className="text-sm font-medium mb-2">Emails válidos para prueba:</h4>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div>admin@naturista.com</div>
                  <div>vendedor@naturista.com</div>
                  <div>bodega@naturista.com</div>
                  <div>contador@naturista.com</div>
                  <div>cliente@naturista.com</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'recovery-sent':
        return (
          <Card className="border-0 shadow-lg">
            <CardHeader className="space-y-1 text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <CardTitle>Email Enviado</CardTitle>
              <CardDescription>
                Hemos enviado un enlace de recuperación a tu email
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <Mail className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Revisa tu bandeja de entrada (incluyendo la carpeta de spam) y sigue las instrucciones para restablecer tu contraseña.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  <strong>Email enviado a:</strong> {recoveryEmail}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  El enlace será válido por 24 horas
                </p>
              </div>

              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    setCurrentView('recover-password');
                    setRecoveryEmail('');
                  }}
                >
                  Reenviar Email
                </Button>
                
                <Button 
                  variant="link" 
                  className="w-full text-sm text-muted-foreground hover:text-primary"
                  onClick={resetRecoveryForm}
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Volver al inicio de sesión
                </Button>
              </div>

              {/* Información adicional */}
              <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-700">
                  <strong>Nota:</strong> En un sistema real, recibirías un email con un enlace seguro para restablecer tu contraseña. 
                  Por ahora, puedes usar las credenciales de prueba para continuar.
                </p>
              </div>
            </CardContent>
          </Card>
        );

      case 'login':
      default:
        return (
          <Card className="border-0 shadow-lg">
            <CardHeader className="space-y-1 text-center">
              <CardTitle>Iniciar Sesión</CardTitle>
              <CardDescription>
                Ingresa tus credenciales para acceder al sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                </Button>
              </form>

              {/* Enlace de recuperar contraseña */}
              <div className="text-center mt-4">
                <Button 
                  variant="link" 
                  className="text-sm text-muted-foreground hover:text-primary p-0 h-auto"
                  onClick={() => setCurrentView('recover-password')}
                >
                  ¿Olvidaste tu contraseña?
                </Button>
              </div>

              {/* Enlace de registro para clientes */}
              <div className="text-center mt-6 pt-6 border-t">
                <p className="text-sm text-muted-foreground mb-3">
                  ¿No tienes cuenta?
                </p>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    clearRegisterForm();
                    setIsRegisterModalOpen(true);
                  }}
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Regístrate como Cliente
                </Button>
              </div>

              {/* Cuentas de prueba */}
              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <h4 className="text-sm font-medium mb-2">Cuentas de Prueba:</h4>
                <div className="space-y-1 text-xs">
                  <div><strong>Admin:</strong> admin@naturista.com / admin123</div>
                  <div><strong>Vendedor:</strong> vendedor@naturista.com / vendedor123</div>
                  <div><strong>Bodega:</strong> bodega@naturista.com / bodega123</div>
                  <div><strong>Contador:</strong> contador@naturista.com / contador123</div>
                  <div><strong>Cliente:</strong> cliente@naturista.com / cliente123</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
        <div className="w-full max-w-md space-y-8">
          {/* Logo y título */}
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <Leaf className="h-12 w-12 text-primary" />
              </div>
            </div>
            <h1 className="text-2xl font-semibold text-foreground">Naturista Store</h1>
            <p className="text-muted-foreground mt-2">Sistema de Gestión Integral</p>
          </div>

          {/* Render current view */}
          {renderCurrentView()}
        </div>
      </div>

      {/* Modal de Registro de Cliente */}
      <Dialog open={isRegisterModalOpen} onOpenChange={setIsRegisterModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Registro de Cliente
            </DialogTitle>
            <DialogDescription>
              Crea tu cuenta como cliente para acceder a la tienda naturista
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="register-firstName">Nombre *</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="register-firstName"
                    value={registerForm.firstName}
                    onChange={(e) => setRegisterForm(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="Tu nombre"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="register-lastName">Apellido *</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="register-lastName"
                    value={registerForm.lastName}
                    onChange={(e) => setRegisterForm(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Tu apellido"
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="register-email">Email *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="register-email"
                  type="email"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="tu@email.com"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="register-phone">Teléfono</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="register-phone"
                  value={registerForm.phone}
                  onChange={(e) => setRegisterForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+1 (555) 123-4567"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="register-documentType">Tipo de Documento *</Label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                  <Select
                    value={registerForm.documentType}
                    onValueChange={(value) => setRegisterForm(prev => ({ ...prev, documentType: value }))}
                  >
                    <SelectTrigger id="register-documentType" className="pl-10">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CC">Cédula de Ciudadanía</SelectItem>
                      <SelectItem value="CE">Cédula de Extranjería</SelectItem>
                      <SelectItem value="TI">Tarjeta de Identidad</SelectItem>
                      <SelectItem value="PAS">Pasaporte</SelectItem>
                      <SelectItem value="NIT">NIT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="register-documentNumber">Número de Documento *</Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="register-documentNumber"
                    value={registerForm.documentNumber}
                    onChange={(e) => setRegisterForm(prev => ({ ...prev, documentNumber: e.target.value }))}
                    placeholder="Número"
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="register-password">Contraseña *</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="register-password"
                  type="password"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Mínimo 6 caracteres"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="register-confirm-password">Confirmar Contraseña *</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="register-confirm-password"
                  type="password"
                  value={registerForm.confirmPassword}
                  onChange={(e) => setRegisterForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  placeholder="Confirma tu contraseña"
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRegisterModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleClientRegister}>
              <UserPlus className="h-4 w-4 mr-2" />
              Crear Cuenta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}