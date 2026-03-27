import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Switch } from '../../../components/ui/switch';
import { Checkbox } from '../../../components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { ScrollArea } from '../../../components/ui/scroll-area';
import { Separator } from '../../../components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../../components/ui/alert-dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/tooltip';
import { toast } from 'sonner';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Shield, 
  Users, 
  Eye, 
  Settings, 
  ToggleLeft, 
  ToggleRight,
  Search,
  Filter,
  Package,
  ShoppingCart,
  Building2,
  FileText,
  BarChart3,
  Truck,
  ShoppingBag,
  UserCheck,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

// Definición de tipos
interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
  action: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  permissions: string[];
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

// Permisos predefinidos del sistema
const SYSTEM_PERMISSIONS: Permission[] = [
  // Módulos principales - Una sola opción por módulo
  { id: 'users_module', name: 'Usuarios', description: 'Acceso completo al módulo de gestión de usuarios', module: 'Usuarios', action: 'module' },
  { id: 'roles_module', name: 'Roles', description: 'Acceso completo al módulo de gestión de roles', module: 'Roles', action: 'module' },
  { id: 'products_module', name: 'Productos', description: 'Acceso completo al módulo de gestión de productos', module: 'Productos', action: 'module' },
  { id: 'providers_module', name: 'Proveedores', description: 'Acceso completo al módulo de gestión de proveedores', module: 'Proveedores', action: 'module' },
  { id: 'purchases_module', name: 'Compras', description: 'Acceso completo al módulo de gestión de compras', module: 'Compras', action: 'module' },
  { id: 'sales_module', name: 'Ventas', description: 'Acceso completo al módulo de gestión de ventas', module: 'Ventas', action: 'module' },
  { id: 'clients_module', name: 'Clientes', description: 'Acceso completo al módulo de gestión de clientes', module: 'Clientes', action: 'module' },
  { id: 'reports_module', name: 'Reportes', description: 'Acceso completo al módulo de reportes y análisis', module: 'Reportes', action: 'module' },
  { id: 'system_module', name: 'Sistema', description: 'Acceso completo al módulo de configuración del sistema', module: 'Sistema', action: 'module' },
];

// Roles predefinidos del sistema
const INITIAL_ROLES: Role[] = [
  {
    id: '1',
    name: 'Administrador',
    description: 'Acceso completo a todas las funcionalidades del sistema',
    isActive: true,
    permissions: SYSTEM_PERMISSIONS.map(p => p.id),
    userCount: 2,
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '2',
    name: 'Vendedor',
    description: 'Acceso a ventas, clientes y productos para consulta',
    isActive: true,
    permissions: [
      'products_module', 'clients_module', 'sales_module'
    ],
    userCount: 5,
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '3',
    name: 'Bodega',
    description: 'Acceso a inventario, productos y compras',
    isActive: true,
    permissions: [
      'products_module', 'providers_module', 'purchases_module', 'reports_module'
    ],
    userCount: 3,
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '4',
    name: 'Contador',
    description: 'Acceso a reportes financieros y datos contables',
    isActive: true,
    permissions: [
      'sales_module', 'purchases_module', 'reports_module'
    ],
    userCount: 1,
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '5',
    name: 'Supervisor',
    description: 'Rol inactivo para supervisores',
    isActive: false,
    permissions: ['sales_module', 'clients_module', 'products_module', 'reports_module'],
    userCount: 0,
    createdAt: '2024-01-10',
    updatedAt: '2024-01-20'
  }
];

// Obtener icono por módulo
const getModuleIcon = (module: string) => {
  switch (module) {
    case 'Usuarios': return Users;
    case 'Roles': return Shield;
    case 'Productos': return Package;
    case 'Proveedores': return Building2;
    case 'Compras': return Truck;
    case 'Ventas': return ShoppingCart;
    case 'Clientes': return ShoppingBag;
    case 'Reportes': return BarChart3;
    case 'Sistema': return Settings;
    default: return FileText;
  }
};

export function RoleManagement() {
  const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('roles');
  const [currentPage, setCurrentPage] = useState(1);

  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
    permissions: [] as string[]
  });

  // Filtrar roles por búsqueda
  const filteredRoles = roles.filter(role =>
    role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    role.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Paginación
  const ITEMS_PER_PAGE = 5;
  const totalPages = Math.ceil(filteredRoles.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedRoles = filteredRoles.slice(startIndex, endIndex);

  // Resetear página cuando cambia la búsqueda
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Agrupar permisos por módulo
  const groupedPermissions = SYSTEM_PERMISSIONS.reduce((acc, permission) => {
    if (!acc[permission.module]) {
      acc[permission.module] = [];
    }
    acc[permission.module].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  // Limpiar formulario
  const clearForm = () => {
    setFormData({
      name: '',
      description: '',
      isActive: true,
      permissions: []
    });
    setSelectedRole(null);
  };

  // Crear nuevo rol
  const handleCreateRole = () => {
    if (!formData.name.trim()) {
      toast.error('El nombre del rol es obligatorio');
      return;
    }

    const newRole: Role = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      isActive: formData.isActive,
      permissions: formData.permissions,
      userCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    setRoles(prev => [...prev, newRole]);
    setIsCreateModalOpen(false);
    clearForm();
    toast.success(`Rol "${newRole.name}" creado exitosamente`);
  };

  // Actualizar rol existente
  const handleUpdateRole = () => {
    if (!selectedRole || !formData.name.trim()) {
      toast.error('Datos del rol incompletos');
      return;
    }

    setRoles(prev => prev.map(role => 
      role.id === selectedRole.id 
        ? {
            ...role,
            name: formData.name,
            description: formData.description,
            isActive: formData.isActive,
            permissions: formData.permissions,
            updatedAt: new Date().toISOString().split('T')[0]
          }
        : role
    ));

    setIsEditModalOpen(false);
    clearForm();
    toast.success(`Rol "${formData.name}" actualizado exitosamente`);
  };

  // Cambiar estado del rol
  const handleToggleRoleStatus = (roleId: string) => {
    setRoles(prev => prev.map(role => 
      role.id === roleId 
        ? { ...role, isActive: !role.isActive, updatedAt: new Date().toISOString().split('T')[0] }
        : role
    ));

    const role = roles.find(r => r.id === roleId);
    if (role) {
      toast.success(`Rol "${role.name}" ${role.isActive ? 'desactivado' : 'activado'}`);
    }
  };

  // Eliminar rol
  const handleDeleteRole = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role && role.userCount > 0) {
      toast.error('No se puede eliminar un rol que tiene usuarios asignados');
      return;
    }

    setRoles(prev => prev.filter(role => role.id !== roleId));
    toast.success(`Rol "${role?.name}" eliminado exitosamente`);
  };

  // Abrir modal de edición
  const openEditModal = (role: Role) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      isActive: role.isActive,
      permissions: [...role.permissions]
    });
    setIsEditModalOpen(true);
  };

  // Abrir modal de permisos
  const openPermissionsModal = (role: Role) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      isActive: role.isActive,
      permissions: [...role.permissions]
    });
    setIsPermissionsModalOpen(true);
  };

  // Manejar cambio de permisos
  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      permissions: checked 
        ? [...prev.permissions, permissionId]
        : prev.permissions.filter(id => id !== permissionId)
    }));
  };

  // Seleccionar todos los permisos de un módulo
  const handleModulePermissionChange = (module: string, checked: boolean) => {
    const modulePermissions = groupedPermissions[module].map(p => p.id);
    
    setFormData(prev => ({
      ...prev,
      permissions: checked
        ? [...new Set([...prev.permissions, ...modulePermissions])]
        : prev.permissions.filter(id => !modulePermissions.includes(id))
    }));
  };

  // Verificar si todos los permisos de un módulo están seleccionados
  const isModuleFullySelected = (module: string) => {
    const modulePermissions = groupedPermissions[module].map(p => p.id);
    return modulePermissions.every(id => formData.permissions.includes(id));
  };

  // Verificar si algunos permisos de un módulo están seleccionados
  const isModulePartiallySelected = (module: string) => {
    const modulePermissions = groupedPermissions[module].map(p => p.id);
    return modulePermissions.some(id => formData.permissions.includes(id)) && !isModuleFullySelected(module);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Gestión de Roles y Permisos
          </h2>
          <p className="text-muted-foreground">
            Administra los roles del sistema y sus permisos asociados
          </p>
        </div>
        
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={clearForm}>
              <Plus className="h-4 w-4 mr-2" />
              Crear Rol
            </Button>
          </DialogTrigger>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="roles">Gestión de Roles</TabsTrigger>
          <TabsTrigger value="permissions">Lista de Permisos</TabsTrigger>
        </TabsList>

        {/* Tab: Gestión de Roles */}
        <TabsContent value="roles" className="space-y-4">
          {/* Búsqueda y filtros */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar roles por nombre o descripción..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Tabla de roles */}
          <Card>
            <CardHeader>
              <CardTitle>Roles del Sistema ({filteredRoles.length})</CardTitle>
              <CardDescription>
                Lista completa de roles con sus estados y cantidad de usuarios asignados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rol</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Usuarios</TableHead>
                    <TableHead>Permisos</TableHead>
                    <TableHead>Última Actualización</TableHead>
                    <TableHead className="text-center">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRoles.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{role.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {role.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={role.isActive ? "default" : "secondary"}
                          className={role.isActive ? "bg-green-100 text-green-800" : ""}
                        >
                          {role.isActive ? (
                            <>
                              <Unlock className="h-3 w-3 mr-1" />
                              Activo
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3 mr-1" />
                              Inactivo
                            </>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{role.userCount} usuarios</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{role.permissions.length} permisos</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {role.updatedAt}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                onClick={() => openPermissionsModal(role)}
                                className="inline-flex items-center justify-center rounded-md p-2 transition-colors hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                                aria-label="Ver rol"
                              >
                                <Eye className="h-4 w-4 text-gray-600" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Ver rol</p>
                            </TooltipContent>
                          </Tooltip>

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                onClick={() => openEditModal(role)}
                                className="inline-flex items-center justify-center rounded-md p-2 transition-colors hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                                aria-label="Editar rol"
                              >
                                <Edit className="h-4 w-4 text-gray-600" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Editar rol</p>
                            </TooltipContent>
                          </Tooltip>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <div>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      className="inline-flex items-center justify-center rounded-md p-2 transition-colors hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-red-600 hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                      disabled={role.userCount > 0}
                                      aria-label="Eliminar rol"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{role.userCount > 0 ? 'No se puede eliminar (tiene usuarios asignados)' : 'Eliminar rol'}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar eliminación</AlertDialogTitle>
                                <AlertDialogDescription>
                                  ¿Estás seguro de que deseas eliminar este rol? Esta acción no se puede deshacer.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => handleDeleteRole(role.id)}
                                  className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
                                >
                                  Eliminar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Paginación */}
              {filteredRoles.length > 0 && (
                <div className="flex items-center justify-between border-t pt-4 mt-4">
                  <div className="text-sm text-muted-foreground">
                    Página {currentPage} de {totalPages}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Siguiente
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Lista de Permisos */}
        <TabsContent value="permissions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Permisos del Sistema ({SYSTEM_PERMISSIONS.length})</CardTitle>
              <CardDescription>
                Lista completa de permisos disponibles organizados por módulos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {Object.entries(groupedPermissions).map(([module, permissions]) => {
                  const Icon = getModuleIcon(module);
                  return (
                    <div key={module}>
                      <div className="flex items-center gap-2 mb-3">
                        <Icon className="h-5 w-5 text-primary" />
                        <h3 className="font-medium">{module}</h3>
                        <Badge variant="outline">{permissions.length} permisos</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-7">
                        {permissions.map((permission) => (
                          <Card key={permission.id} className="p-3">
                            <div className="space-y-1">
                              <div className="font-medium text-sm">{permission.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {permission.description}
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {permission.action}
                              </Badge>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal: Crear Rol */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Crear Nuevo Rol</DialogTitle>
            <DialogDescription>
              Define un nuevo rol y asigna los permisos correspondientes
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Información básica */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Nombre del Rol</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: Supervisor de Ventas"
                />
              </div>
              
              <div>
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe las responsabilidades de este rol..."
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="isActive">Rol activo</Label>
              </div>
            </div>

            {/* Permisos */}
            <div>
              <Label>Permisos ({formData.permissions.length} seleccionados)</Label>
              <ScrollArea className="h-64 border rounded-md p-4">
                <div className="space-y-3">
                  {SYSTEM_PERMISSIONS.map((permission) => {
                    const Icon = getModuleIcon(permission.module);
                    const isSelected = formData.permissions.includes(permission.id);
                    
                    return (
                      <div key={permission.id} className="flex items-center space-x-3">
                        <Checkbox
                          id={permission.id}
                          checked={isSelected}
                          onCheckedChange={(checked) => handlePermissionChange(permission.id, checked as boolean)}
                          className={isSelected ? "border-primary bg-primary" : ""}
                        />
                        <div className="flex items-center space-x-2 flex-1">
                          <Icon className="h-4 w-4 text-primary" />
                          <div>
                            <Label 
                              htmlFor={permission.id} 
                              className={`cursor-pointer ${isSelected ? 'text-primary font-medium' : ''}`}
                            >
                              {permission.name}
                            </Label>
                            <div className="text-xs text-muted-foreground">
                              {permission.description}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateRole}>
              Crear Rol
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Editar Rol */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Editar Rol</DialogTitle>
            <DialogDescription>
              Modifica la información y permisos del rol seleccionado
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Información básica */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Nombre del Rol</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              
              <div>
                <Label htmlFor="edit-description">Descripción</Label>
                <Textarea
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                />
                <Label htmlFor="edit-isActive">Rol activo</Label>
              </div>

              {selectedRole && (
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>Usuarios asignados: {selectedRole.userCount}</div>
                  <div>Creado: {selectedRole.createdAt}</div>
                  <div>Actualizado: {selectedRole.updatedAt}</div>
                </div>
              )}
            </div>

            {/* Permisos */}
            <div>
              <Label>Permisos ({formData.permissions.length} seleccionados)</Label>
              <ScrollArea className="h-64 border rounded-md p-4">
                <div className="space-y-3">
                  {SYSTEM_PERMISSIONS.map((permission) => {
                    const Icon = getModuleIcon(permission.module);
                    const isSelected = formData.permissions.includes(permission.id);
                    
                    return (
                      <div key={permission.id} className="flex items-center space-x-3">
                        <Checkbox
                          id={permission.id}
                          checked={isSelected}
                          onCheckedChange={(checked) => handlePermissionChange(permission.id, checked as boolean)}
                          className={isSelected ? "border-primary bg-primary" : ""}
                        />
                        <div className="flex items-center space-x-2 flex-1">
                          <Icon className="h-4 w-4 text-primary" />
                          <div>
                            <Label 
                              htmlFor={permission.id} 
                              className={`cursor-pointer ${isSelected ? 'text-primary font-medium' : ''}`}
                            >
                              {permission.name}
                            </Label>
                            <div className="text-xs text-muted-foreground">
                              {permission.description}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateRole}>
              Actualizar Rol
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Ver Permisos */}
      <Dialog open={isPermissionsModalOpen} onOpenChange={setIsPermissionsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Permisos del Rol: {selectedRole?.name}</DialogTitle>
            <DialogDescription>
              Permisos asignados a este rol ({selectedRole?.permissions.length} total)
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-96">
            <div className="space-y-4">
              {Object.entries(groupedPermissions).map(([module, permissions]) => {
                const rolePermissions = permissions.filter(p => selectedRole?.permissions.includes(p.id));
                
                if (rolePermissions.length === 0) return null;
                
                const Icon = getModuleIcon(module);
                
                return (
                  <div key={module}>
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="h-4 w-4 text-primary" />
                      <h4 className="font-medium">{module}</h4>
                      <Badge variant="outline">{rolePermissions.length} permisos</Badge>
                    </div>
                    <div className="ml-6 space-y-2">
                      {rolePermissions.map((permission) => (
                        <div key={permission.id} className="flex items-start gap-2">
                          <UserCheck className="h-4 w-4 text-green-600 mt-0.5" />
                          <div>
                            <div className="font-medium text-sm">{permission.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {permission.description}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button onClick={() => setIsPermissionsModalOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}