import { Component, Inject, PLATFORM_ID, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

// 👇 Ruta corregida (un nivel arriba)
import { CarritoService, CarritoItem } from '../servicios/carrito.service';
import { Producto } from '../modelos/producto';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './catalogo.html',
  styleUrls: ['./catalogo.scss']
})
export class CatalogoComponent implements OnInit, OnDestroy {
  productos: Producto[] = [];
  cargando = true;
  error = '';

  private cantidades = new Map<number, number>();
  private sub?: Subscription;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private carrito: CarritoService
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.http.get<Producto[]>('http://localhost:4300/api/productos').subscribe({
        next: (data) => { this.productos = Array.isArray(data) ? data : []; this.cargando = false; },
        error: (err) => { console.error(err); this.cargando = false; this.error = 'No se pudo cargar el catálogo.'; }
      });

      this.sub = this.carrito.items$.subscribe((items: CarritoItem[]) => {
        this.cantidades.clear();
        for (const it of items) this.cantidades.set(it.producto.id, it.cantidad);
      });
    }
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }

  onImgError(ev: Event): void {
    const el = ev.target as HTMLImageElement;
    el.src = '/assets/placeholder.jpg';
  }

  agregar(p: Producto): void { this.carrito.agregar(p, 1); }

  inc(id: number): void {
    const actual = this.cantidades.get(id) || 0;
    this.carrito.actualizar(id, actual + 1);
  }

  dec(id: number): void {
    const actual = this.cantidades.get(id) || 0;
    const nueva = actual - 1;
    if (nueva <= 0) this.carrito.eliminar(id);
    else this.carrito.actualizar(id, nueva);
  }

  cantidad(id: number): number { return this.cantidades.get(id) || 0; }

  trackById(_i: number, p: Producto) { return p.id; }
}
