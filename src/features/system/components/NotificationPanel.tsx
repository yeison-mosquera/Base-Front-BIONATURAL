import React from 'react';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Separator } from '../../../components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../../../components/ui/sheet';
import { ScrollArea } from '../../../components/ui/scroll-area';
import { 
  Bell, 
  Gift, 
  TrendingUp, 
  Users, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Star,
  Percent,
  Package,
  UserPlus,
  ShoppingCart
} from 'lucide-react';

interface User {
  name: string;
  email: string;
  role: string;
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

// Mock notifications data based on user role
const getNotificationsByRole = (role: string) => {
  switch (role) {
    case 'Administrador':
      return [
        {
          id: 1,
          type: 'role_assignment',
          title: 'Nueva solicitud de rol',
          description: 'Roberto Silva solicita acceso de Contador',
          time: '5 min',
          icon: UserPlus,
          priority: 'high',
          actionable: true
        },
        {
          id: 2,
          type: 'low_stock',
          title: 'Stock crítico',
          description: '8 productos requieren reabastecimiento urgente',
          time: '15 min',
          icon: AlertTriangle,
          priority: 'high',
          actionable: true
        },
        {
          id: 3,
          type: 'sales_milestone',
          title: 'Meta de ventas alcanzada',
          description: 'Se superó la meta mensual en un 12%',
          time: '1 hora',
          icon: TrendingUp,
          priority: 'medium',
          actionable: false
        },
        {
          id: 4,
          type: 'new_user',
          title: 'Nuevo usuario registrado',
          description: 'María González se registró como cliente',
          time: '2 horas',
          icon: Users,
          priority: 'low',
          actionable: false
        }
      ];
    
    case 'Vendedor':
      return [
        {
          id: 1,
          type: 'promotion',
          title: '🎉 Promoción Especial',
          description: '20% descuento en Aceites Esenciales - Válido hasta mañana',
          time: '30 min',
          icon: Percent,
          priority: 'high',
          actionable: true
        },
        {
          id: 2,
          type: 'new_arrivals',
          title: 'Nuevos productos disponibles',
          description: 'Llegaron 5 nuevos suplementos naturales',
          time: '1 hora',
          icon: Package,
          priority: 'medium',
          actionable: true
        },
        {
          id: 3,
          type: 'customer_inquiry',
          title: 'Consulta de cliente',
          description: 'Cliente pregunta sobre propiedades del Té Verde',
          time: '3 horas',
          icon: Users,
          priority: 'medium',
          actionable: true
        }
      ];

    case 'Bodega':
      return [
        {
          id: 1,
          type: 'restock_needed',
          title: 'Reabastecer inventario',
          description: 'Cúrcuma en Polvo está agotada',
          time: '10 min',
          icon: AlertTriangle,
          priority: 'high',
          actionable: true
        },
        {
          id: 2,
          type: 'shipment_arrived',
          title: 'Envío recibido',
          description: 'Llegó pedido de Hierbas Naturales S.A.',
          time: '45 min',
          icon: CheckCircle,
          priority: 'medium',
          actionable: true
        }
      ];

    case 'Contador':
      return [
        {
          id: 1,
          type: 'payment_received',
          title: 'Pago recibido',
          description: 'Transferencia de $2,450 procesada',
          time: '20 min',
          icon: CheckCircle,
          priority: 'medium',
          actionable: false
        },
        {
          id: 2,
          type: 'report_ready',
          title: 'Reporte mensual listo',
          description: 'Informe financiero de Agosto disponible',
          time: '2 horas',
          icon: TrendingUp,
          priority: 'medium',
          actionable: true
        }
      ];

    default:
      return [
        {
          id: 1,
          type: 'offer',
          title: '🌿 Oferta Especial',
          description: '25% descuento en tu primera compra',
          time: '1 hora',
          icon: Gift,
          priority: 'high',
          actionable: true
        },
        {
          id: 2,
          type: 'new_product',
          title: 'Nuevo producto',
          description: 'Descubre nuestro nuevo Té de Manzanilla Orgánico',
          time: '4 horas',
          icon: Star,
          priority: 'medium',
          actionable: true
        }
      ];
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800';
    case 'medium':
      return 'bg-orange-100 text-orange-800';
    case 'low':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getQuickActions = (role: string) => {
  switch (role) {
    case 'Administrador':
      return [
        { label: 'Ver Stock Crítico', action: 'view_stock', icon: Package },
        { label: 'Asignar Roles', action: 'assign_roles', icon: UserPlus },
        { label: 'Reportes de Ventas', action: 'view_reports', icon: TrendingUp }
      ];
    
    case 'Vendedor':
      return [
        { label: 'Ver Promociones', action: 'view_promotions', icon: Percent },
        { label: 'Nuevos Productos', action: 'view_products', icon: Package },
        { label: 'Atender Consultas', action: 'customer_service', icon: Users }
      ];

    case 'Bodega':
      return [
        { label: 'Gestionar Stock', action: 'manage_stock', icon: Package },
        { label: 'Recibir Envíos', action: 'receive_shipments', icon: CheckCircle }
      ];

    case 'Contador':
      return [
        { label: 'Ver Reportes', action: 'view_reports', icon: TrendingUp },
        { label: 'Pagos Pendientes', action: 'pending_payments', icon: Clock }
      ];

    default:
      return [
        { label: 'Ver Ofertas', action: 'view_offers', icon: Gift },
        { label: 'Explorar Productos', action: 'browse_products', icon: ShoppingCart }
      ];
  }
};

export function NotificationPanel({ isOpen, onClose, user }: NotificationPanelProps) {
  const notifications = getNotificationsByRole(user.role);
  const quickActions = getQuickActions(user.role);
  const unreadCount = notifications.filter(n => n.priority === 'high').length;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notificaciones
            {unreadCount > 0 && (
              <Badge className="bg-red-500 text-white ml-2">
                {unreadCount}
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription>
            Actualizaciones para {user.role}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Quick Actions */}
          {quickActions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Acciones Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    className="w-full justify-start"
                    onClick={() => {
                      console.log(`Action: ${action.action}`);
                      // Handle action based on role
                    }}
                  >
                    <action.icon className="h-4 w-4 mr-2" />
                    {action.label}
                  </Button>
                ))}
              </CardContent>
            </Card>
          )}

          <Separator />

          {/* Notifications List */}
          <div>
            <h3 className="font-medium mb-4">Notificaciones Recientes</h3>
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {notifications.map((notification) => {
                  const IconComponent = notification.icon;
                  return (
                    <Card key={notification.id} className="p-3">
                      <div className="flex gap-3">
                        <div className="flex-shrink-0">
                          <div className={`p-2 rounded-full ${
                            notification.priority === 'high' 
                              ? 'bg-red-100 text-red-600' 
                              : notification.priority === 'medium'
                              ? 'bg-orange-100 text-orange-600'
                              : 'bg-green-100 text-green-600'
                          }`}>
                            <IconComponent className="h-4 w-4" />
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <h4 className="font-medium text-sm truncate">
                              {notification.title}
                            </h4>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${getPriorityColor(notification.priority)}`}
                              >
                                {notification.priority}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {notification.time}
                              </span>
                            </div>
                          </div>
                          
                          <p className="text-sm text-muted-foreground mt-1">
                            {notification.description}
                          </p>

                          {notification.actionable && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-2"
                              onClick={() => {
                                console.log(`Handle notification: ${notification.id}`);
                              }}
                            >
                              Ver Detalles
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          {/* Footer */}
          <div className="mt-6">
            <Button variant="outline" className="w-full" onClick={onClose}>
              Cerrar Notificaciones
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}