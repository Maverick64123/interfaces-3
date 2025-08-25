import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { Producto } from '../modelos/producto';

export interface CarritoItem {
  producto: Producto;
  cantidad: number;
}

@Injectable({ providedIn: 'root' })
export class CarritoService {
  private _items = new BehaviorSubject<CarritoItem[]>([]);
  readonly items$ = this._items.asObservable();

  readonly total$ = this.items$.pipe(
    map(items => items.reduce((a, x) => a + x.producto.precio * x.cantidad, 0))
  );

  agregar(producto: Producto, cantidad = 1): void {
    const items = [...this._items.value];
    const i = items.findIndex(it => it.producto.id === producto.id);
    if (i >= 0) items[i] = { ...items[i], cantidad: items[i].cantidad + cantidad };
    else items.push({ producto, cantidad });
    this._items.next(items);
  }

  actualizar(id: number, cantidad: number): void {
    const items = this._items.value.map(it => it.producto.id === id ? { ...it, cantidad } : it)
                                   .filter(it => it.cantidad > 0);
    this._items.next(items);
  }

  eliminar(id: number): void {
    const items = this._items.value.filter(it => it.producto.id !== id);
    this._items.next(items);
  }

  vaciar(): void { this._items.next([]); }
}
