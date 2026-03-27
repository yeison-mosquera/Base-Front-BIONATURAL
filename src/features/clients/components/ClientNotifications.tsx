import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Separator } from '../../../components/ui/separator';
import { ScrollArea } from '../../../components/ui/scroll-area';
import { toast } from 'sonner';
import { 
  Bell,
  CheckCircle,
  Package,
  ShoppingBag,
  CreditCard,
  Tag,
  Truck,
  ArrowLeft,
  Clock,
  Leaf
} from 'lucide-react';

interface ClientNotificationsProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  onBack: () => void;
}

interface Notification {
  id: string;
  type: 'order' | 'promotion' | 'payment' | 'shipping' | 'general';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  priority: 'low' | 'normal' | 'high';
}

const SAMPLE_NOTIFICATIONS: Notification[] = [
  {
    id: '3',
    type: 'promotion',
    title: 'Oferta Especial: 20% de descuento',
    message: 'Aprovecha nuestra oferta en aceites esenciales. Válido hasta el 31 de enero.',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    isRead: true,
    priority: 'normal'
  },
  {
    id: '4',
    type: 'payment',
    title: 'Pago Procesado',
    message: 'Tu pago de $67.50 ha sido procesado exitosamente.',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    isRead: true,
    priority: 'low'
  },
  {
    id: '5',
    type: 'general',
    title: 'Nuevos productos disponibles',
    message: 'Hemos agregado nuevos suplementos naturales a nuestro catálogo.',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
    isRead: false,
    priority: 'low'
  },
  {
    id: '6',
    type: 'promotion',
    title: 'Descuento en Tés Orgánicos',
    message: 'Disfruta de un 15% de descuento en toda nuestra colección de tés e infusiones orgánicas.',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    isRead: false,
    priority: 'normal'
  },
  {
    id: '7',
    type: 'general',
    title: 'Consejos de Bienestar Natural',
    message: 'Descubre 5 formas naturales de mejorar tu energía diaria con nuestros productos.',
    timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
    isRead: true,
    priority: 'low'
  }
];

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'order':
      return ShoppingBag;
    case 'shipping':
      return Truck;
    case 'promotion':
      return Tag;
    case 'payment':
      return CreditCard;
    case 'general':
    default:
      return Package;
  }
};

const getNotificationColor = (type: string, priority: string) => {
  if (priority === 'high') return 'text-red-600 bg-red-50';
  
  switch (type) {
    case 'order':
      return 'text-blue-600 bg-blue-50';
    case 'shipping':
      return 'text-green-600 bg-green-50';
    case 'promotion':
      return 'text-purple-600 bg-purple-50';
    case 'payment':
      return 'text-teal-600 bg-teal-50';
    case 'general':
    default:
      return 'text-gray-600 bg-gray-50';
  }
};

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case 'high':
      return { color: 'bg-red-500 text-white', label: 'Urgente' };
    case 'normal':
      return { color: 'bg-blue-500 text-white', label: 'Normal' };
    case 'low':
    default:
      return { color: 'bg-gray-500 text-white', label: 'Baja' };
  }
};

const formatTimestamp = (timestamp: Date) => {
  const now = new Date();
  const diff = now.getTime() - timestamp.getTime();
  
  if (diff < 60 * 1000) {
    return 'Hace un momento';
  } else if (diff < 60 * 60 * 1000) {
    const minutes = Math.floor(diff / (60 * 1000));
    return `Hace ${minutes} minuto${minutes > 1 ? 's' : ''}`;
  } else if (diff < 24 * 60 * 60 * 1000) {
    const hours = Math.floor(diff / (60 * 60 * 1000));
    return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
  } else if (diff < 7 * 24 * 60 * 60 * 1000) {
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    return `Hace ${days} día${days > 1 ? 's' : ''}`;
  } else {
    return timestamp.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }
};

export function ClientNotifications({ user, onBack }: ClientNotificationsProps) {
  const [notifications, setNotifications] = useState<Notification[]>(SAMPLE_NOTIFICATIONS);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const unreadCount = notifications.filter(n => !n.isRead).length;
  
  const filteredNotifications = notifications.filter(notification => {
    switch (filter) {
      case 'unread':
        return !notification.isRead;
      case 'read':
        return notification.isRead;
      default:
        return true;
    }
  });



  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b p-4 bg-background">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={onBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver
            </Button>
            <div className="flex items-center gap-2">
              <Leaf className="h-6 w-6 text-primary" />
              <h1>Mis Notificaciones</h1>
            </div>
          </div>
          

        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <Bell className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-xl font-semibold">{notifications.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-red-100">
                  <Clock className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">No leídas</p>
                  <p className="text-xl font-semibold">{unreadCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-green-100">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Leídas</p>
                  <p className="text-xl font-semibold">{notifications.length - unreadCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Filtrar Notificaciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button 
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
              >
                Todas ({notifications.length})
              </Button>
              <Button 
                variant={filter === 'unread' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('unread')}
              >
                No leídas ({unreadCount})
              </Button>
              <Button 
                variant={filter === 'read' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('read')}
              >
                Leídas ({notifications.length - unreadCount})
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notifications List */}
        <Card>
          <CardHeader>
            <CardTitle>Notificaciones</CardTitle>
            <CardDescription>
              {filteredNotifications.length} notificaciones encontradas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <div className="space-y-4">
                {filteredNotifications.length === 0 ? (
                  <div className="text-center py-12">
                    <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-medium mb-2">No hay notificaciones</h3>
                    <p className="text-muted-foreground">
                      No tienes notificaciones en esta categoría.
                    </p>
                  </div>
                ) : (
                  filteredNotifications.map((notification) => {
                    const Icon = getNotificationIcon(notification.type);
                    const colorClass = getNotificationColor(notification.type, notification.priority);
                    const priorityBadge = getPriorityBadge(notification.priority);
                    
                    return (
                      <Card 
                        key={notification.id}
                        className={`${!notification.isRead ? 'border-l-4 border-l-primary bg-primary/5' : ''} transition-all hover:shadow-md`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className={`p-2 rounded-full ${colorClass}`}>
                              <Icon className="h-5 w-5" />
                            </div>
                            
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <h3 className={`font-medium ${!notification.isRead ? 'text-primary' : ''}`}>
                                  {notification.title}
                                </h3>
                                <div className="flex items-center gap-2">
                                  <Badge className={`${priorityBadge.color} text-xs`}>
                                    {priorityBadge.label}
                                  </Badge>
                                  {!notification.isRead && (
                                    <Badge className="bg-primary text-primary-foreground text-xs">
                                      Nuevo
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              
                              <p className="text-muted-foreground text-sm mb-3">
                                {notification.message}
                              </p>
                              
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-muted-foreground">
                                  {formatTimestamp(notification.timestamp)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}