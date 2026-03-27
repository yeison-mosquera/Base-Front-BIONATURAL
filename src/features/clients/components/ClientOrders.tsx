import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../../components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { toast } from 'sonner';
import { usePersistedState, STORAGE_KEYS } from '../../../shared/utils/storage';
import { 
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  Eye,
  Edit,
  XCircle,
  Download,
  MapPin,
  Calendar,
  DollarSign,
  Phone,
  Mail,
  User,
  ShoppingBag,
  FileText,
  Trash2
} from 'lucide-react';
import jsPDF from 'jspdf';

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  category: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface Order {
  id: string;
  orderNumber: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  orderDate: string;
  pickupDate?: string;
  pickupTime?: string;
  status: 'Pendiente' | 'En Empaque' | 'Entregado';
  paymentMethod: 'Efectivo' | 'Tarjeta' | 'Transferencia';
  paymentStatus: 'Pendiente' | 'Pagado' | 'Parcial';
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  items: OrderItem[];
  pickupLocation: 'Tienda Principal';
  notes?: string;
  createdBy: string;
  createdDate: string;
  updatedDate: string;
}

interface ClientOrdersProps {
  user: { name: string; email: string; role: string };
  onBack: () => void;
}

const ORDER_STATUS_CONFIG = {
  'Pendiente': { color: 'bg-yellow-100 text-yellow-800 border-yellow-300', icon: Clock, label: 'Pendiente' },
  'En Empaque': { color: 'bg-blue-100 text-blue-800 border-blue-300', icon: Package, label: 'En Empaque' },
  'Entregado': { color: 'bg-green-100 text-green-800 border-green-300', icon: CheckCircle, label: 'Entregado' }
};

export function ClientOrders({ user, onBack }: ClientOrdersProps) {
  const [orders, setOrders] = usePersistedState<Order[]>(STORAGE_KEYS.ORDERS, []);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  // Filtrar solo los pedidos del cliente actual
  const userOrders = orders.filter(order => order.clientEmail === user.email);

  // Filtrar pedidos por búsqueda
  const filteredOrders = userOrders.filter(order => 
    order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Función para descargar PDF
  const downloadOrderPDF = (order: Order) => {
    const doc = new jsPDF();
    
    // Encabezado
    doc.setFontSize(20);
    doc.text('Bionatural', 20, 20);
    doc.setFontSize(12);
    doc.text('Tienda Naturista', 20, 28);
    
    // Línea separadora
    doc.line(20, 32, 190, 32);
    
    // Título
    doc.setFontSize(16);
    doc.text('Comprobante de Pedido', 20, 42);
    
    // Información del pedido
    doc.setFontSize(11);
    doc.text(`Número de Pedido: ${order.orderNumber}`, 20, 52);
    doc.text(`Fecha: ${order.orderDate}`, 20, 58);
    doc.text(`Estado: ${order.status}`, 20, 64);
    
    // Información del cliente
    doc.setFontSize(12);
    doc.text('Datos del Cliente:', 20, 74);
    doc.setFontSize(10);
    doc.text(`Nombre: ${order.clientName}`, 20, 80);
    doc.text(`Email: ${order.clientEmail}`, 20, 86);
    doc.text(`Teléfono: ${order.clientPhone}`, 20, 92);
    
    // Información de retiro
    doc.setFontSize(12);
    doc.text('Información de Retiro:', 20, 102);
    doc.setFontSize(10);
    doc.text(`Lugar: ${order.pickupLocation}`, 20, 108);
    if (order.pickupDate) {
      doc.text(`Fecha programada: ${order.pickupDate}`, 20, 114);
    }
    if (order.pickupTime) {
      doc.text(`Hora: ${order.pickupTime}`, 20, 120);
    }
    
    // Línea separadora
    doc.line(20, 126, 190, 126);
    
    // Productos
    doc.setFontSize(12);
    doc.text('Productos:', 20, 136);
    
    let yPosition = 142;
    doc.setFontSize(9);
    doc.text('Producto', 20, yPosition);
    doc.text('Cant.', 120, yPosition);
    doc.text('Precio', 145, yPosition);
    doc.text('Subtotal', 170, yPosition);
    
    yPosition += 6;
    order.items.forEach((item, index) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.setFontSize(9);
      doc.text(item.productName.substring(0, 35), 20, yPosition);
      doc.text(item.quantity.toString(), 120, yPosition);
      doc.text(`$${item.price.toFixed(2)}`, 145, yPosition);
      doc.text(`$${item.subtotal.toFixed(2)}`, 170, yPosition);
      yPosition += 6;
    });
    
    // Línea separadora
    yPosition += 4;
    doc.line(20, yPosition, 190, yPosition);
    yPosition += 8;
    
    // Totales
    doc.setFontSize(10);
    doc.text(`Subtotal:`, 145, yPosition);
    doc.text(`$${order.subtotal.toFixed(2)}`, 170, yPosition);
    yPosition += 6;
    
    doc.text(`IVA (19%):`, 145, yPosition);
    doc.text(`$${order.tax.toFixed(2)}`, 170, yPosition);
    yPosition += 6;
    
    if (order.discount > 0) {
      doc.text(`Descuento:`, 145, yPosition);
      doc.text(`-$${order.discount.toFixed(2)}`, 170, yPosition);
      yPosition += 6;
    }
    
    doc.setFontSize(12);
    doc.text(`Total:`, 145, yPosition);
    doc.text(`$${order.total.toFixed(2)}`, 170, yPosition);
    yPosition += 10;
    
    // Método de pago
    doc.setFontSize(10);
    doc.text(`Método de Pago: ${order.paymentMethod}`, 20, yPosition);
    doc.text(`Estado de Pago: ${order.paymentStatus}`, 20, yPosition + 6);
    
    // Notas
    if (order.notes) {
      yPosition += 16;
      doc.setFontSize(10);
      doc.text('Notas:', 20, yPosition);
      doc.setFontSize(9);
      const notesLines = doc.splitTextToSize(order.notes, 170);
      doc.text(notesLines, 20, yPosition + 6);
    }
    
    // Pie de página
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(`Página ${i} de ${pageCount}`, 20, 285);
      doc.text('Gracias por tu compra - Bionatural', 105, 285, { align: 'center' });
    }
    
    // Descargar
    doc.save(`Pedido_${order.orderNumber}.pdf`);
    toast.success('PDF descargado exitosamente');
  };

  // Función para ver detalles
  const viewOrderDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailDialogOpen(true);
  };

  // Función para editar pedido
  const handleEditOrder = (order: Order) => {
    if (order.status !== 'Pendiente') {
      toast.error('Solo puedes modificar pedidos en estado Pendiente');
      return;
    }
    setEditingOrder({ ...order });
    setIsEditDialogOpen(true);
  };

  // Función para guardar cambios de edición
  const saveOrderEdits = () => {
    if (!editingOrder) return;

    setOrders(prev => prev.map(order => 
      order.id === editingOrder.id 
        ? { ...editingOrder, updatedDate: new Date().toISOString().split('T')[0] }
        : order
    ));

    setIsEditDialogOpen(false);
    toast.success('Pedido actualizado exitosamente');
  };

  // Función para actualizar cantidad de producto en edición
  const updateEditItemQuantity = (itemId: string, newQuantity: number) => {
    if (!editingOrder) return;

    const updatedItems = editingOrder.items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          quantity: newQuantity,
          subtotal: item.price * newQuantity
        };
      }
      return item;
    });

    const newSubtotal = updatedItems.reduce((sum, item) => sum + item.subtotal, 0);
    const newTax = newSubtotal * 0.19;
    const newTotal = newSubtotal + newTax - editingOrder.discount;

    setEditingOrder({
      ...editingOrder,
      items: updatedItems,
      subtotal: newSubtotal,
      tax: newTax,
      total: newTotal
    });
  };

  // Función para eliminar producto en edición
  const removeEditItem = (itemId: string) => {
    if (!editingOrder) return;

    const updatedItems = editingOrder.items.filter(item => item.id !== itemId);

    if (updatedItems.length === 0) {
      toast.error('No puedes eliminar todos los productos');
      return;
    }

    const newSubtotal = updatedItems.reduce((sum, item) => sum + item.subtotal, 0);
    const newTax = newSubtotal * 0.19;
    const newTotal = newSubtotal + newTax - editingOrder.discount;

    setEditingOrder({
      ...editingOrder,
      items: updatedItems,
      subtotal: newSubtotal,
      tax: newTax,
      total: newTotal
    });
  };

  // Función para cancelar pedido
  const cancelOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
      toast.error('Pedido no encontrado');
      return;
    }

    if (order.status !== 'Pendiente') {
      toast.error('Solo puedes cancelar pedidos en estado Pendiente');
      return;
    }

    setOrders(prev => prev.filter(o => o.id !== orderId));
    toast.success(`Pedido ${order.orderNumber} cancelado exitosamente`);
  };

  // Actualizar en tiempo real
  useEffect(() => {
    const interval = setInterval(() => {
      // Recargar orders del localStorage para sincronizar con cambios del admin
      const storedOrders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
      setOrders(storedOrders);
    }, 5000); // Actualizar cada 5 segundos

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b p-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
            <div>
              <h1>Mis Pedidos</h1>
              <p className="text-muted-foreground">
                Gestiona y da seguimiento a tus pedidos
              </p>
            </div>
          </div>

          {/* Buscador */}
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Input
                placeholder="Buscar por número de pedido o estado..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
              <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="max-w-6xl mx-auto p-6">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium mb-2">No tienes pedidos</h3>
              <p className="text-muted-foreground mb-6">
                {searchTerm ? 'No se encontraron pedidos con ese criterio de búsqueda' : 'Aún no has realizado ningún pedido'}
              </p>
              <Button onClick={onBack}>
                Explorar Productos
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map(order => {
              const statusConfig = ORDER_STATUS_CONFIG[order.status];
              const StatusIcon = statusConfig.icon;

              return (
                <Card key={order.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                          <Badge className={`${statusConfig.color} border`}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {statusConfig.label}
                          </Badge>
                        </div>
                        <CardDescription>
                          Realizado el {order.orderDate}
                          {order.pickupDate && ` • Retiro: ${order.pickupDate} ${order.pickupTime || ''}`}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-lg">${order.total.toFixed(2)}</div>
                        <div className="text-sm text-muted-foreground">
                          {order.items.length} producto{order.items.length !== 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Pago:</span>
                          <span className="font-medium">{order.paymentMethod} - {order.paymentStatus}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Retiro:</span>
                          <span className="font-medium">{order.pickupLocation}</span>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Subtotal:</span>
                          <span>${order.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">IVA (19%):</span>
                          <span>${order.tax.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <Separator className="my-4" />

                    {/* Acciones */}
                    <div className="flex flex-wrap gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => viewOrderDetails(order)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Ver Detalles
                      </Button>

                      {order.status === 'Pendiente' && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleEditOrder(order)}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Modificar
                        </Button>
                      )}

                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => downloadOrderPDF(order)}
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Descargar PDF
                      </Button>

                      {order.status === 'Pendiente' && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground">
                              <XCircle className="h-4 w-4 mr-1" />
                              Cancelar Pedido
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Cancelar pedido?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción no se puede deshacer. El pedido {order.orderNumber} será cancelado permanentemente.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>No, mantener</AlertDialogCancel>
                              <AlertDialogAction onClick={() => cancelOrder(order.id)} className="bg-destructive hover:bg-destructive/90">
                                Sí, cancelar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Dialog de Detalles */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalles del Pedido {selectedOrder?.orderNumber}</DialogTitle>
            <DialogDescription>
              Información completa del pedido
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              {/* Estado */}
              <div>
                <Label className="text-sm font-medium">Estado del Pedido</Label>
                <div className="mt-2">
                  <Badge className={`${ORDER_STATUS_CONFIG[selectedOrder.status].color} border text-base px-3 py-1`}>
                    {ORDER_STATUS_CONFIG[selectedOrder.status].label}
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* Información del Cliente */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Información del Cliente</Label>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Nombre:</span>
                    <p className="font-medium">{selectedOrder.clientName}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <p className="font-medium">{selectedOrder.clientEmail}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Teléfono:</span>
                    <p className="font-medium">{selectedOrder.clientPhone}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Fecha de pedido:</span>
                    <p className="font-medium">{selectedOrder.orderDate}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Información de Retiro */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Información de Retiro</Label>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Lugar:</span>
                    <p className="font-medium">{selectedOrder.pickupLocation}</p>
                  </div>
                  {selectedOrder.pickupDate && (
                    <div>
                      <span className="text-muted-foreground">Fecha programada:</span>
                      <p className="font-medium">{selectedOrder.pickupDate}</p>
                    </div>
                  )}
                  {selectedOrder.pickupTime && (
                    <div>
                      <span className="text-muted-foreground">Hora:</span>
                      <p className="font-medium">{selectedOrder.pickupTime}</p>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Productos */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Productos</Label>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead className="text-center">Cantidad</TableHead>
                      <TableHead className="text-right">Precio</TableHead>
                      <TableHead className="text-right">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedOrder.items.map(item => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{item.productName}</div>
                            <div className="text-xs text-muted-foreground">{item.category}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">{item.quantity}</TableCell>
                        <TableCell className="text-right">${item.price.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-medium">${item.subtotal.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Separator />

              {/* Totales */}
              <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-medium">${selectedOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">IVA (19%):</span>
                  <span className="font-medium">${selectedOrder.tax.toFixed(2)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Descuento:</span>
                    <span className="font-medium text-green-600">-${selectedOrder.discount.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between">
                  <span className="font-semibold">Total:</span>
                  <span className="font-semibold text-lg text-primary">${selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              {/* Método de pago */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Método de pago:</span>
                  <p className="font-medium">{selectedOrder.paymentMethod}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Estado de pago:</span>
                  <p className="font-medium">{selectedOrder.paymentStatus}</p>
                </div>
              </div>

              {/* Notas */}
              {selectedOrder.notes && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Notas</Label>
                    <p className="text-sm text-muted-foreground">{selectedOrder.notes}</p>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de Edición */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modificar Pedido {editingOrder?.orderNumber}</DialogTitle>
            <DialogDescription>
              Puedes modificar las cantidades o eliminar productos
            </DialogDescription>
          </DialogHeader>

          {editingOrder && (
            <div className="space-y-6">
              {/* Información de Retiro */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Fecha y Hora de Retiro</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-pickupDate">Fecha</Label>
                    <Input
                      id="edit-pickupDate"
                      type="date"
                      value={editingOrder.pickupDate || ''}
                      onChange={(e) => setEditingOrder({ ...editingOrder, pickupDate: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-pickupTime">Hora</Label>
                    <Input
                      id="edit-pickupTime"
                      type="text"
                      value={editingOrder.pickupTime || ''}
                      onChange={(e) => setEditingOrder({ ...editingOrder, pickupTime: e.target.value })}
                      placeholder="ej: 10:00-12:00"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Productos */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Productos</Label>
                <div className="space-y-3">
                  {editingOrder.items.map(item => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{item.productName}</div>
                        <div className="text-xs text-muted-foreground">{item.category}</div>
                        <div className="text-sm mt-1">${item.price.toFixed(2)} c/u</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateEditItemQuantity(item.id, Math.max(1, item.quantity - 1))}
                        >
                          -
                        </Button>
                        <span className="w-12 text-center font-medium">{item.quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateEditItemQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </Button>
                      </div>
                      <div className="text-right w-24">
                        <div className="font-medium">${item.subtotal.toFixed(2)}</div>
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removeEditItem(item.id)}
                        disabled={editingOrder.items.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Totales */}
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/20 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-medium">${editingOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">IVA (19%):</span>
                  <span className="font-medium">${editingOrder.tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="font-semibold">Total:</span>
                  <span className="font-semibold text-lg text-primary">${editingOrder.total.toFixed(2)}</span>
                </div>
              </div>

              {/* Notas */}
              <div>
                <Label htmlFor="edit-notes">Notas (opcional)</Label>
                <Input
                  id="edit-notes"
                  value={editingOrder.notes || ''}
                  onChange={(e) => setEditingOrder({ ...editingOrder, notes: e.target.value })}
                  placeholder="Agrega notas adicionales..."
                />
              </div>

              {/* Acciones */}
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={saveOrderEdits}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Guardar Cambios
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
