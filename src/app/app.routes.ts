import { Routes } from '@angular/router';
import { CatalogoComponent } from './paginas/catalogo';
import { CarritoComponent } from './paginas/carrito';

export const routes: Routes = [
  { path: '', component: CatalogoComponent },
  { path: 'carrito', component: CarritoComponent },
  { path: '**', redirectTo: '' },
];
