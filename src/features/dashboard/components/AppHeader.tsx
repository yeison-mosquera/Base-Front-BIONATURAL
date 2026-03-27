import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { SidebarTrigger } from '../../../components/ui/sidebar';
import { 
  Leaf, 
  ChevronDown,
  ShoppingCart
} from 'lucide-react';

interface AppHeaderProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  onLogout: () => void;
  cartItemsCount: number;
  onCartOpen: () => void;
  onUserSidebarOpen: () => void;
}

export function AppHeader({ user, onLogout, cartItemsCount, onCartOpen, onUserSidebarOpen }: AppHeaderProps) {
  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Administrador':
        return 'bg-red-100 text-red-800';
      case 'Vendedor':
        return 'bg-blue-100 text-blue-800';
      case 'Bodega':
        return 'bg-green-100 text-green-800';
      case 'Contador':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get notification count based on role
  const getNotificationCount = (role: string) => {
    switch (role) {
      case 'Administrador':
        return 4;
      case 'Vendedor':
        return 3;
      case 'Bodega':
        return 2;
      case 'Contador':
        return 2;
      default:
        return 2;
    }
  };

  const notificationCount = getNotificationCount(user.role);

  return (
    <div className="border-b p-4 bg-background">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <Leaf className="h-6 w-6 text-primary" />
            <h1>Tienda Naturista - Sistema de Gestión</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Shopping Cart */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="relative"
            onClick={onCartOpen}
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
            onClick={onUserSidebarOpen}
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src="" alt={user.name} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getUserInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="text-left hidden md:block">
              <div className="text-sm font-medium">{user.name}</div>
              <div className="text-xs text-muted-foreground">
                <Badge className={`${getRoleColor(user.role)} text-xs`}>
                  {user.role}
                </Badge>
              </div>
            </div>
            <ChevronDown className="h-4 w-4 transition-transform duration-200" />
            {/* Notification badge on the user menu */}
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                {notificationCount}
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}