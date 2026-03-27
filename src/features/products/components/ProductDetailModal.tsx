import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import { 
  ShoppingCart, 
  Package, 
  Star, 
  Leaf, 
  Plus, 
  Minus,
  Heart,
  Share2,
  Info,
  Shield,
  Truck,
  Clock,
  X,
  ChevronLeft,
  ChevronRight,
  FileText,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface Product {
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

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}

export function ProductDetailModal({ product, isOpen, onClose, onAddToCart }: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Reset states when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setQuantity(1);
      setCurrentImageIndex(0);
    }
  }, [isOpen]);

  if (!product) return null;

  // Imágenes del carrusel - imagen principal + vista de ficha técnica
  const carouselItems = [
    { type: 'image', content: product.image },
    ...(product.technicalSheet ? [{ type: 'technical-sheet' as const }] : [])
  ];

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
    toast.success(`${product.name} (${quantity}x) agregado al carrito`);
    onClose();
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? 'Eliminado de favoritos' : 'Agregado a favoritos');
  };

  const shareProduct = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: product.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(`${product.name} - $${product.price}`);
      toast.success('Información del producto copiada');
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % carouselItems.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);
  };

  const getStockStatus = () => {
    if (product.stock === 0) return { text: 'Agotado', color: 'bg-red-50 text-red-700 border-red-200', icon: <Package className="h-3 w-3" /> };
    if (product.stock < 10) return { text: 'Pocas unidades', color: 'bg-orange-50 text-orange-700 border-orange-200', icon: <Clock className="h-3 w-3" /> };
    return { text: 'Disponible', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <CheckCircle2 className="h-3 w-3" /> };
  };

  const stockStatus = getStockStatus();

  // Descripción ampliada con información completa
  const getDetailedDescription = () => {
    const baseDescription = product.description || 'Producto natural de alta calidad';
    
    return `${baseDescription}\n\nEste producto ha sido cuidadosamente seleccionado siguiendo nuestros estándares de calidad Bionatural. ${
      product.category === 'Aceites Esenciales' 
        ? 'Nuestros aceites esenciales son 100% puros, extraídos mediante procesos naturales que preservan todas sus propiedades terapéuticas. Ideales para aromaterapia, masajes y cuidado personal.'
        : product.category === 'Suplementos'
        ? 'Formulado con ingredientes naturales de origen vegetal, sin aditivos artificiales ni conservantes. Contribuye al bienestar general y complementa una dieta saludable.'
        : product.category === 'Cosméticos Naturales'
        ? 'Elaborado con ingredientes botánicos certificados, libre de parabenos, sulfatos y químicos agresivos. Perfecto para el cuidado diario de tu piel.'
        : 'Producto natural seleccionado bajo estrictos controles de calidad para garantizar su pureza y efectividad.'
    }\n\n${product.supplier ? `Proveedor certificado: ${product.supplier}.` : ''} Todos nuestros productos cumplen con las normativas sanitarias vigentes y son sometidos a rigurosos controles de calidad.`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[1200px] w-[98vw] max-h-[98vh] p-0 overflow-hidden bg-white border-0 shadow-2xl">
        {/* Accessibility headers */}
        <DialogHeader className="sr-only">
          <DialogTitle>
            Detalles del producto: {product.name}
          </DialogTitle>
          <DialogDescription>
            {product.description} - Precio: ${product.price} - Stock disponible: {product.stock} unidades
          </DialogDescription>
        </DialogHeader>
        
        {/* Close button */}
        <Button 
          variant="ghost" 
          size="sm"
          onClick={onClose}
          className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-white hover:bg-gray-100 shadow-lg border-0"
          aria-label="Cerrar modal de detalles del producto"
        >
          <X className="h-5 w-5" />
        </Button>

        <div className="flex flex-col lg:flex-row h-full overflow-y-auto">
          {/* Left Side - Carrusel de Imágenes */}
          <div className="lg:w-[45%] p-8 bg-gradient-to-br from-gray-50 to-white border-r border-gray-100">
            <div className="max-w-xl mx-auto">
              {/* Carrusel principal */}
              <div className="relative aspect-square w-full bg-white rounded-2xl shadow-lg overflow-hidden mb-4">
                {currentImageIndex === 0 ? (
                  // Imagen del producto
                  <div className="relative w-full h-full">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Overlay con badge de stock */}
                    <div className="absolute top-4 left-4">
                      <Badge className={`${stockStatus.color} border text-xs font-medium shadow-sm`}>
                        {stockStatus.icon}
                        <span className="ml-1">{stockStatus.text}</span>
                      </Badge>
                    </div>
                    
                    {/* Botones de favorito y compartir */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={toggleFavorite}
                        className="w-10 h-10 rounded-full bg-white/95 hover:bg-white shadow-md border-0"
                      >
                        <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={shareProduct}
                        className="w-10 h-10 rounded-full bg-white/95 hover:bg-white shadow-md border-0"
                      >
                        <Share2 className="h-4 w-4 text-gray-600" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  // Ficha técnica
                  <div className="w-full h-full p-8 bg-gradient-to-br from-primary/5 to-secondary/5 overflow-y-auto">
                    <div className="flex items-center gap-2 mb-6">
                      <FileText className="h-6 w-6 text-primary" />
                      <h3 className="text-xl font-semibold text-gray-900">Ficha Técnica</h3>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-xs text-gray-500 mb-1">Código SKU</div>
                        <div className="font-semibold text-gray-900">{product.sku || `BN-${product.id}`}</div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-xs text-gray-500 mb-1">Código de Barras</div>
                        <div className="font-semibold text-gray-900">{product.barcode || 'No especificado'}</div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-xs text-gray-500 mb-1">Categoría</div>
                        <div className="font-semibold text-gray-900">{product.category}</div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-xs text-gray-500 mb-1">Proveedor</div>
                        <div className="font-semibold text-gray-900">{product.supplier || 'No especificado'}</div>
                      </div>
                      
                      {product.weight && (
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                          <div className="text-xs text-gray-500 mb-1">Peso</div>
                          <div className="font-semibold text-gray-900">{product.weight}g</div>
                        </div>
                      )}
                      
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-xs text-gray-500 mb-1">Stock Disponible</div>
                        <div className="font-semibold text-gray-900">{product.stock} unidades</div>
                      </div>
                      
                      {product.minStock && (
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                          <div className="text-xs text-gray-500 mb-1">Stock Mínimo</div>
                          <div className="font-semibold text-gray-900">{product.minStock} unidades</div>
                        </div>
                      )}
                      
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-xs text-gray-500 mb-1">Estado</div>
                        <Badge variant="outline" className="font-semibold">
                          {product.status || 'Activo'}
                        </Badge>
                      </div>
                      
                      {product.technicalSheet && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(product.technicalSheet, '_blank')}
                          className="w-full mt-2"
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          Descargar Ficha Completa
                        </Button>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Botones de navegación del carrusel */}
                {carouselItems.length > 1 && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={prevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-md border-0"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={nextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-md border-0"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  </>
                )}
              </div>
              
              {/* Indicadores del carrusel */}
              {carouselItems.length > 1 && (
                <div className="flex justify-center gap-2">
                  {carouselItems.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        index === currentImageIndex 
                          ? 'bg-primary w-8' 
                          : 'bg-gray-300 hover:bg-gray-400'
                      }`}
                      aria-label={index === 0 ? 'Ver imagen del producto' : 'Ver ficha técnica'}
                    />
                  ))}
                </div>
              )}
              
              {/* Características del producto */}
              <div className="grid grid-cols-3 gap-3 mt-6">
                <div className="text-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                  <Leaf className="h-6 w-6 text-primary mx-auto mb-2" />
                  <span className="text-xs text-gray-600">100% Natural</span>
                </div>
                <div className="text-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                  <Shield className="h-6 w-6 text-secondary mx-auto mb-2" />
                  <span className="text-xs text-gray-600">Certificado</span>
                </div>
                <div className="text-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                  <Truck className="h-6 w-6 text-emerald-600 mx-auto mb-2" />
                  <span className="text-xs text-gray-600">Envío Rápido</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Información del Producto */}
          <div className="lg:w-[55%] p-8 flex flex-col overflow-y-auto">
            {/* Encabezado del producto */}
            <div className="mb-6">
              <Badge variant="outline" className="mb-3">
                {product.category}
              </Badge>
              
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-3">
                {product.name}
              </h1>
              
              {/* Rating */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={`h-5 w-5 ${i < 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  ))}
                </div>
                <span className="text-gray-600">(4.2)</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-600">24 reseñas</span>
              </div>
              
              {/* Precio */}
              <div className="flex items-baseline gap-3 mb-6">
                <div className="text-5xl font-bold text-primary">
                  ${product.price}
                </div>
                <div className="text-gray-500">
                  por unidad
                </div>
              </div>
            </div>

            {/* Descripción Detallada */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Info className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-semibold text-gray-900">Descripción del Producto</h3>
              </div>
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {getDetailedDescription()}
                </p>
              </div>
            </div>

            {/* Información rápida */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-gradient-to-br from-primary/5 to-primary/10 p-5 rounded-xl border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="h-4 w-4 text-primary" />
                  <div className="text-xs text-gray-600">Stock Disponible</div>
                </div>
                <div className="text-2xl font-bold text-gray-900">{product.stock}</div>
                <div className="text-xs text-gray-500">unidades disponibles</div>
              </div>
              
              <div className="bg-gradient-to-br from-secondary/5 to-secondary/10 p-5 rounded-xl border border-secondary/20">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4 text-secondary" />
                  <div className="text-xs text-gray-600">Código SKU</div>
                </div>
                <div className="text-xl font-bold text-gray-900">{product.sku || `BN-${product.id}`}</div>
                <div className="text-xs text-gray-500">identificador único</div>
              </div>
            </div>

            {/* Selector de Cantidad */}
            {product.stock > 0 && (
              <div className="mb-8">
                <label className="block text-base font-semibold text-gray-900 mb-3">
                  Cantidad:
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden bg-white">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={decreaseQuantity}
                      disabled={quantity <= 1}
                      className="w-12 h-12 hover:bg-gray-50 border-0 disabled:opacity-40"
                    >
                      <Minus className="h-5 w-5" />
                    </Button>
                    
                    <div className="w-20 h-12 flex items-center justify-center border-x-2 border-gray-200 bg-gray-50">
                      <span className="text-xl font-bold text-gray-900">{quantity}</span>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={increaseQuantity}
                      disabled={quantity >= product.stock}
                      className="w-12 h-12 hover:bg-gray-50 border-0 disabled:opacity-40"
                    >
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  <div className="text-gray-600">
                    <span className="font-medium">{product.stock}</span> disponibles
                  </div>
                </div>
              </div>
            )}

            {/* Botones de Acción */}
            <div className="mt-auto space-y-3">
              {product.stock > 0 ? (
                <>
                  <Button 
                    onClick={handleAddToCart} 
                    className="w-full h-14 text-lg font-semibold bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Agregar al Carrito - ${(product.price * quantity).toFixed(2)}
                  </Button>
                  
                  {product.technicalSheet && (
                    <Button 
                      variant="outline" 
                      onClick={() => setCurrentImageIndex(1)}
                      className="w-full h-12 text-base font-medium border-2 hover:bg-gray-50"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Ver Ficha Técnica Completa
                    </Button>
                  )}
                </>
              ) : (
                <div className="text-center p-8 bg-gradient-to-br from-red-50 to-red-100 rounded-2xl border-2 border-red-200">
                  <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-3" />
                  <h3 className="text-xl font-semibold text-red-800 mb-2">Producto Agotado</h3>
                  <p className="text-red-600 mb-4">
                    Te notificaremos cuando vuelva a estar disponible
                  </p>
                  <Button variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                    Notificarme cuando esté disponible
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}