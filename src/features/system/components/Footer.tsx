import React from 'react';

export function Footer() {
  return (
    <footer className="mt-16">
      {/* Footer con fondo verde solo para derechos de autor */}
      <div className="bg-primary text-primary-foreground py-4">
        <div className="container mx-auto px-6 text-center">
          <p className="text-sm">
            © 2024 Bionatural. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}