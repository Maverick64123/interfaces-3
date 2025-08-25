/* ============================================================
   Servidor Express para API (Angular 20 SSR + Vite Dev Server)
   - Atiende SOLO /api/** y deja que Angular sirva el resto (next())
   - 20 productos con imágenes /assets/img/imagen01.jpg … imagen20.jpg
   - CSRF (csurf) + JWT demo + CSP básica
   ============================================================ */

import express, { Request, Response, NextFunction, RequestHandler } from 'express';
import cookieParser from 'cookie-parser';
import csrf from 'csurf';
import jwt from 'jsonwebtoken';

// ==== Instancia Express SOLO para la API ====
const api = express();
api.use(express.json());
api.use(cookieParser());

// CSP simple
api.use((req: Request, res: Response, next: NextFunction): void => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self';"
  );
  next();
});

// ==== CSRF ====
const csrfProtection = csrf({
  cookie: { key: 'XSRF-TOKEN', httpOnly: false, sameSite: 'lax', secure: false },
});
api.get('/api/csrf-token', csrfProtection, (req: Request, res: Response): void => {
  res.json({ csrfToken: (req as any).csrfToken() });
});

// ==== Auth demo (JWT) + roles ====
const JWT_SECRET = 'demo-secret-123'; // prod: variable de entorno

function verificarJWT(req: Request, res: Response, next: NextFunction): void {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) { res.status(401).json({ error: 'No autorizado' }); return; }
  try { (req as any).usuario = jwt.verify(token, JWT_SECRET); next(); return; }
  catch { res.status(401).json({ error: 'Token inválido' }); return; }
}
function requiereRol(rol: 'admin' | 'cliente') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const u = (req as any).usuario;
    if (!u || u.rol !== rol) { res.status(403).json({ error: 'Prohibido' }); return; }
    next(); return;
  };
}
api.post('/api/login', (req: Request, res: Response): void => {
  const { email, password, rol } = (req.body || {}) as { email?: string; password?: string; rol?: string };
  if (!email || !password) { res.status(400).json({ error: 'Faltan credenciales' }); return; }
  const token = jwt.sign({ sub: email, rol: rol === 'admin' ? 'admin' : 'cliente' }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, rol: rol === 'admin' ? 'admin' : 'cliente', email });
});

// ==== Datos y CRUD ====
type Producto = {
  id: number; sku: string; nombre: string;
  categoria: 'laptop' | 'pc' | 'raton' | 'teclado';
  precio: number; descripcion: string; imagen: string;
};
let productos: Producto[] = [
  { id: 1, sku: 'LAP-001', nombre: 'Laptop Pro 14',     categoria: 'laptop',  precio: 4999.00, descripcion: 'Ultrabook ligera con alto rendimiento.', imagen: '/assets/img/imagen01.jpg' },
  { id: 2, sku: 'LAP-002', nombre: 'Laptop Ultrabook',  categoria: 'laptop',  precio: 4599.00, descripcion: 'Portátil delgada para trabajo y viajes.', imagen: '/assets/img/imagen02.jpg' },
  { id: 3, sku: 'LAP-003', nombre: 'Laptop Gamer 15',   categoria: 'laptop',  precio: 6899.00, descripcion: 'Gráficos dedicados y pantalla 144Hz.',     imagen: '/assets/img/imagen03.jpg' },
  { id: 4, sku: 'LAP-004', nombre: 'Laptop Trabajo 15', categoria: 'laptop',  precio: 3899.00, descripcion: 'Equilibrio perfecto para oficina.',        imagen: '/assets/img/imagen04.jpg' },
  { id: 5, sku: 'LAP-005', nombre: 'Laptop Básica 14',  categoria: 'laptop',  precio: 2499.00, descripcion: 'Ideal para tareas y estudio.',            imagen: '/assets/img/imagen05.jpg' },
  { id: 6, sku: 'PC-006', nombre: 'PC Creativo',        categoria: 'pc',      precio: 3699.00, descripcion: 'Edición de foto/video fluida.',           imagen: '/assets/img/imagen06.jpg' },
  { id: 7, sku: 'PC-007', nombre: 'PC Gamer RTX',       categoria: 'pc',      precio: 7999.00, descripcion: 'GPU RTX y alto FPS en 1440p.',           imagen: '/assets/img/imagen07.jpg' },
  { id: 8, sku: 'PC-008', nombre: 'PC Oficina',         categoria: 'pc',      precio: 1999.00, descripcion: 'Silenciosa y eficiente para oficina.',    imagen: '/assets/img/imagen08.jpg' },
  { id: 9, sku: 'PC-009', nombre: 'PC Compacta',        categoria: 'pc',      precio: 2599.00, descripcion: 'Formato pequeño, gran desempeño.',       imagen: '/assets/img/imagen09.jpg' },
  { id:10, sku: 'PC-010', nombre: 'PC Workstation',     categoria: 'pc',      precio: 9999.00, descripcion: 'Multinúcleo para cargas pesadas.',       imagen: '/assets/img/imagen10.jpg' },
  { id:11, sku: 'RAT-011', nombre: 'Ratón Inalámbrico', categoria: 'raton',   precio: 129.00,  descripcion: 'Portátil y preciso para diario.',         imagen: '/assets/img/imagen11.jpg' },
  { id:12, sku: 'RAT-012', nombre: 'Ratón Gamer RGB',   categoria: 'raton',   precio: 199.00,  descripcion: 'Sensor 26K DPI e iluminación.',          imagen: '/assets/img/imagen12.jpg' },
  { id:13, sku: 'RAT-013', nombre: 'Ratón Ergonómico',  categoria: 'raton',   precio: 159.00,  descripcion: 'Diseño vertical para muñeca.',           imagen: '/assets/img/imagen13.jpg' },
  { id:14, sku: 'RAT-014', nombre: 'Ratón Silencioso',  categoria: 'raton',   precio: 99.00,   descripcion: 'Clicks silenciosos en oficina.',         imagen: '/assets/img/imagen14.jpg' },
  { id:15, sku: 'RAT-015', nombre: 'Ratón Portátil',    categoria: 'raton',   precio: 79.00,   descripcion: 'Compacto para viajar.',                  imagen: '/assets/img/imagen15.jpg' },
  { id:16, sku: 'TEC-016', nombre: 'Teclado Mecánico',  categoria: 'teclado', precio: 289.00,  descripcion: 'Switches táctiles, construcción sólida.', imagen: '/assets/img/imagen16.jpg' },
  { id:17, sku: 'TEC-017', nombre: 'Teclado Membrana',  categoria: 'teclado', precio: 119.00,  descripcion: 'Suave y silencioso para oficina.',       imagen: '/assets/img/imagen17.jpg' },
  { id:18, sku: 'TEC-018', nombre: 'Teclado 60%',       categoria: 'teclado', precio: 249.00,  descripcion: 'Compacto para escritorios pequeños.',    imagen: '/assets/img/imagen18.jpg' },
  { id:19, sku: 'TEC-019', nombre: 'Teclado Inalámbrico',categoria: 'teclado',precio: 199.00,  descripcion: 'Bluetooth multi-dispositivo.',           imagen: '/assets/img/imagen19.jpg' },
  { id:20, sku: 'TEC-020', nombre: 'Teclado Retroiluminado', categoria: 'teclado', precio: 179.00, descripcion: 'Luz blanca para trabajar de noche.', imagen: '/assets/img/imagen20.jpg' },
];

api.get('/api/productos', (req: Request, res: Response): void => { res.json(productos); });
api.get('/api/productos/:id', (req: Request, res: Response): void => {
  const id = Number(req.params['id']); const p = productos.find(x => x.id === id);
  if (!p) { res.status(404).json({ error: 'No encontrado' }); return; }
  res.json(p);
});
api.post('/api/productos', verificarJWT, requiereRol('admin'), csrfProtection, (req: Request, res: Response): void => {
  const body = req.body as Partial<Producto>;
  const id = (productos.length ? Math.max(...productos.map(p => p.id)) : 0) + 1;
  const nuevo: Producto = {
    id, sku: body.sku || `SKU-${id}`, nombre: body.nombre || 'Producto nuevo',
    categoria: (body.categoria as any) || 'pc', precio: Number(body.precio) || 0,
    descripcion: body.descripcion || '', imagen: body.imagen || '/assets/img/imagen01.jpg',
  };
  productos.push(nuevo); res.status(201).json(nuevo);
});
api.put('/api/productos/:id', verificarJWT, requiereRol('admin'), csrfProtection, (req: Request, res: Response): void => {
  const id = Number(req.params['id']); const idx = productos.findIndex(p => p.id === id);
  if (idx === -1) { res.status(404).json({ error: 'No encontrado' }); return; }
  productos[idx] = { ...productos[idx], ...req.body, id }; res.json(productos[idx]);
});
api.delete('/api/productos/:id', verificarJWT, requiereRol('admin'), csrfProtection, (req: Request, res: Response): void => {
  const id = Number(req.params['id']); const prev = productos.length; productos = productos.filter(p => p.id !== id);
  if (productos.length === prev) { res.status(404).json({ error: 'No encontrado' }); return; }
  res.json({ ok: true });
});

// ============================================================
// MIDDLEWARE para Angular dev server
// - Atiende solo /api/** -> nuestra app Express
// - Resto -> next() para que Angular sirva la SPA/SSR
// ============================================================
export function reqHandler(req: any, res: any, next: any) {
  if (req?.url?.startsWith('/api/')) {
    (api as any)(req, res, next);
  } else {
    next();
  }
}
// Export alternativo por si el builder busca "handler"
export function handler(req: any, res: any, next: any) { return reqHandler(req, res, next); }
export default reqHandler;
