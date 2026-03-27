import { BarChart3, Briefcase, Building2, DollarSign, FileText, Home, Package, ShoppingCart, Truck, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface SidebarItem {
  icon: LucideIcon;
  label: string;
  id: string;
  roles: string[];
}

export const SIDEBAR_ITEMS: SidebarItem[] = [
  { icon: Home, label: 'Inicio', id: 'home', roles: ['Administrador', 'Vendedor', 'Bodega', 'Contador'] },
  { icon: BarChart3, label: 'Dashboard y Reportes', id: 'dashboard', roles: ['Administrador', 'Vendedor', 'Bodega', 'Contador'] },
  { icon: Users, label: 'Gestión de Usuarios', id: 'users', roles: ['Administrador'] },
  { icon: Briefcase, label: 'Gestión de Empleados', id: 'employees', roles: ['Administrador'] },
  { icon: Building2, label: 'Proveedores', id: 'providers', roles: ['Administrador'] },
  { icon: Package, label: 'Productos', id: 'products', roles: ['Administrador', 'Vendedor', 'Bodega'] },
  { icon: ShoppingCart, label: 'Categorías', id: 'categories', roles: ['Administrador'] },
  { icon: Truck, label: 'Compras', id: 'purchases', roles: ['Administrador', 'Bodega', 'Contador'] },
  { icon: FileText, label: 'Pedidos', id: 'orders', roles: ['Administrador', 'Vendedor'] },
  { icon: DollarSign, label: 'Ventas', id: 'sales', roles: ['Administrador', 'Vendedor'] }
];
