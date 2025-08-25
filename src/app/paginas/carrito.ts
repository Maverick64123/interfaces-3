import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

// 👇 Ruta corregida (un nivel arriba)
import { CarritoService, CarritoItem } from '../servicios/carrito.service';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './carrito.html',
  styleUrls: ['./carrito.scss'],
})
export class CarritoComponent implements OnInit {
  items$!: Observable<CarritoItem[]>;
  total$!: Observable<number>;

  mostrarCheckout = false;
  checkout = { nombre: '', tarjeta: '', direccion: '' };

  constructor(private carrito: CarritoService) {}

  ngOnInit(): void {
    this.items$ = this.carrito.items$;
    this.total$ = this.carrito.total$;
  }

  total(items: CarritoItem[]): number {
    let s = 0;
    for (const it of items) s += it.producto.precio * it.cantidad;
    return s;
  }

  cambiarCantidad(id: number, valor: any): void {
    const n = Number(valor);
    if (!Number.isFinite(n)) return;
    if (n <= 0) this.carrito.eliminar(id);
    else this.carrito.actualizar(id, n);
  }

  quitar(id: number): void { this.carrito.eliminar(id); }
  vaciar(): void { this.carrito.vaciar(); }

  irAPago(): void { this.mostrarCheckout = true; }
  cerrarCheckout(): void { this.mostrarCheckout = false; }

  finalizarCompra(frm: NgForm): void {
    if (frm.invalid) return;
    alert('✅ Pago simulado correctamente. ¡Gracias por su compra!');
    this.carrito.vaciar();
    this.mostrarCheckout = false;
  }

  trackItem(_i: number, it: CarritoItem) { return it.producto.id; }
}
