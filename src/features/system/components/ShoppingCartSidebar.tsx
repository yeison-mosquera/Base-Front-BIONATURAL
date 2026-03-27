import React from 'react';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../../../components/ui/sheet';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import { ScrollArea } from '../../../components/ui/scroll-area';
import { toast } from 'sonner';
import { 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingBag,
  CreditCard,
  ArrowRight,
  Truck,
  Package,
  CheckCircle,
  AlertCircle,
  Gift
} from 'lucide-react';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
}

interface ShoppingCartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemoveItem: (id: number) => void;
  onClearCart: () => void;
  onCheckout: () => void;
}

export function ShoppingCartSidebar({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout
}: ShoppingCartSidebarProps) {
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const taxAmount = totalPrice * 0.19; // IVA 19%
  const freeShippingThreshold = 50;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - totalPrice);
  const qualifiesForFreeShipping = totalPrice >= freeShippingThreshold;

  const handleQuantityChange = (id: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      onRemoveItem(id);
      toast.success('Producto eliminado del carrito');
    } else {
      onUpdateQuantity(id, newQuantity);
    }
  };

  const handleRemoveItem = (id: number) => {
    const item = cartItems.find(item => item.id === id);
    onRemoveItem(id);
    if (item) {
      toast.success(`${item.name} eliminado del carrito`);
    }
  };

  const handleClearCart = () => {
    onClearCart();
    toast.success('Carrito vaciado');
  };

  const handleCheckoutClick = () => {
    onCheckout();
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Carrito de Compras
          </SheetTitle>
          <SheetDescription>
            {totalItems > 0 ? `${totalItems} artículo${totalItems !== 1 ? 's' : ''} en tu carrito` : 'Tu carrito está vacío'}
          </SheetDescription>
          
          {/* Indicador de retiro gratis */}
          {totalItems > 0 && (
            <div className="mt-3">
              <div className="flex items-center gap-2 text-green-600 bg-green-50 p-2 rounded-lg">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">¡Felicidades! Retiro gratis en tienda</span>
              </div>
            </div>
          )}
        </SheetHeader>

        {cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 text-center px-6">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Tu carrito está vacío</h3>
            <p className="text-muted-foreground mb-4">
              Agrega algunos productos naturales para comenzar tu compra
            </p>
            <Button onClick={onClose}>
              <Package className="h-4 w-4 mr-2" />
              Explorar Productos
            </Button>
          </div>
        ) : (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Lista de productos con scroll */}
            <ScrollArea className="flex-1 px-6">
              <div className="space-y-3 py-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-3 p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="w-16 h-16 rounded overflow-hidden flex-shrink-0">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate text-sm">{item.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">{item.category}</Badge>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="text-sm">
                          <span className="text-muted-foreground">${item.price.toFixed(2)} × </span>
                          <span className="font-medium">{item.quantity}</span>
                        </div>
                        <div className="font-medium text-primary">
                          ${(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          
                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                          onClick={() => handleRemoveItem(item.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Resumen y botones - siempre visibles */}
            <div className="border-t bg-background px-6 py-4 space-y-3">
              {/* Resumen de compra mejorado */}
              <div className="space-y-2 bg-muted/30 p-3 rounded-lg">
                <h4 className="font-medium flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Resumen del Pedido
                </h4>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal ({totalItems} artículos)</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Retiro en tienda</span>
                    <span className="text-green-600">Gratis</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IVA (19%)</span>
                    <span>${taxAmount.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-medium text-base">
                    <span>Total</span>
                    <span className="text-primary">
                      ${(totalPrice + taxAmount).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Beneficios adicionales */}
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span>Productos 100% naturales certificados</span>
                </div>
                <div className="flex items-center gap-2">
                  <Gift className="h-3 w-3 text-purple-600" />
                  <span>Garantía de satisfacción de 30 días</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-3 w-3 text-blue-600" />
                  <span>Retiro en tienda disponible</span>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="space-y-2">
                <Button className="w-full" size="lg" onClick={handleCheckoutClick}>
                  <CreditCard className="h-4 w-4 mr-2" />
                  Proceder con el Pedido
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={onClose}
                >
                  Continuar Comprando
                </Button>
                
                <Button 
                  variant="ghost" 
                  className="w-full text-red-500 hover:text-red-700 hover:bg-red-50" 
                  onClick={handleClearCart}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Vaciar Carrito
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}