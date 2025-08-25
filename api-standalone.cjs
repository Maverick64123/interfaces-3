// api-standalone.cjs
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

/** 20 productos con rutas de imagen en /assets/img/imagenXX.jpg */
const productos = [
  { id: 1,  nombre: 'Laptop Pro 14', sku: 'LP-001', categoria: 'laptop',  precio: 4500, descripcion: 'Laptop para diseño y desarrollo.', imagen: '/assets/img/imagen01.jpg', stock: 12 },
  { id: 2,  nombre: 'Mouse Gamer RGB', sku: 'MS-002', categoria: 'raton',   precio: 120,  descripcion: 'Sensor óptico de alta precisión.', imagen: '/assets/img/imagen02.jpg', stock: 40 },
  { id: 3,  nombre: 'Teclado Mecánico', sku: 'KB-003', categoria: 'teclado', precio: 220,  descripcion: 'Switches azules, retroiluminado.', imagen: '/assets/img/imagen03.jpg', stock: 30 },
  { id: 4,  nombre: 'Monitor 27" 144Hz', sku: 'MN-004', categoria: 'monitor', precio: 1500, descripcion: 'IPS, 1ms, 144Hz.',                imagen: '/assets/img/imagen04.jpg', stock: 18 },
  { id: 5,  nombre: 'Headset 7.1',       sku: 'HS-005', categoria: 'audio',   precio: 350,  descripcion: 'Sonido envolvente virtual.',     imagen: '/assets/img/imagen05.jpg', stock: 25 },
  { id: 6,  nombre: 'PC Creativo',       sku: 'PC-006', categoria: 'pc',      precio: 5200, descripcion: 'Workstation para edición.',       imagen: '/assets/img/imagen06.jpg', stock: 7  },
  { id: 7,  nombre: 'Silla Ergonómica',  sku: 'CH-007', categoria: 'silla',   precio: 980,  descripcion: 'Soporte lumbar, reclinable.',     imagen: '/assets/img/imagen07.jpg', stock: 15 },
  { id: 8,  nombre: 'Impresora Láser',   sku: 'PR-008', categoria: 'impresora', precio: 1100, descripcion: 'WiFi, dúplex.',                imagen: '/assets/img/imagen08.jpg', stock: 10 },
  { id: 9,  nombre: 'SSD NVMe 1TB',      sku: 'SD-009', categoria: 'almacenamiento', precio: 420, descripcion: 'PCIe 4.0 rápido.',         imagen: '/assets/img/imagen09.jpg', stock: 50 },
  { id: 10, nombre: 'Router WiFi 6',     sku: 'RT-010', categoria: 'red',     precio: 380,  descripcion: 'Cobertura amplia, MU-MIMO.',     imagen: '/assets/img/imagen10.jpg', stock: 22 },
  { id: 11, nombre: 'Tablet 10"',        sku: 'TB-011', categoria: 'tablet',  precio: 1200, descripcion: 'Pantalla IPS, 4GB RAM.',         imagen: '/assets/img/imagen11.jpg', stock: 17 },
  { id: 12, nombre: 'Webcam 1080p',      sku: 'WC-012', categoria: 'video',   precio: 160,  descripcion: 'Full HD, micrófono integrado.',  imagen: '/assets/img/imagen12.jpg', stock: 33 },
  { id: 13, nombre: 'Parlantes BT',      sku: 'SP-013', categoria: 'audio',   precio: 210,  descripcion: 'Bluetooth 5.0, graves potentes.',imagen: '/assets/img/imagen13.jpg', stock: 27 },
  { id: 14, nombre: 'Micro USB',         sku: 'MC-014', categoria: 'audio',   precio: 290,  descripcion: 'Ideal para streaming.',           imagen: '/assets/img/imagen14.jpg', stock: 19 },
  { id: 15, nombre: 'Switch 8p',         sku: 'SW-015', categoria: 'red',     precio: 150,  descripcion: 'Gigabit, compacto.',              imagen: '/assets/img/imagen15.jpg', stock: 35 },
  { id: 16, nombre: 'GPU Gamer',         sku: 'GP-016', categoria: 'gpu',     precio: 3200, descripcion: '12GB GDDR6, Ray Tracing.',        imagen: '/assets/img/imagen16.jpg', stock: 6  },
  { id: 17, nombre: 'Cámara IP',         sku: 'IP-017', categoria: 'seguridad', precio: 260, descripcion: 'Visión nocturna, app móvil.',    imagen: '/assets/img/imagen17.jpg', stock: 20 },
  { id: 18, nombre: 'Hub USB-C',         sku: 'HB-018', categoria: 'accesorio', precio: 130, descripcion: 'HDMI + USB 3.0 + PD.',          imagen: '/assets/img/imagen18.jpg', stock: 44 },
  { id: 19, nombre: 'Ventilador RGB',    sku: 'FN-019', categoria: 'pc',      precio: 90,   descripcion: '120mm silencioso.',               imagen: '/assets/img/imagen19.jpg', stock: 60 },
  { id: 20, nombre: 'Case ATX',          sku: 'CS-020', categoria: 'pc',      precio: 340,  descripcion: 'Vidrio templado, airflow.',       imagen: '/assets/img/imagen20.jpg', stock: 12 },
];

app.get('/api/productos', (_req, res) => res.json(productos));
app.get('/api/productos/:id', (req, res) => {
  const p = productos.find(x => x.id === Number(req.params.id));
  if (!p) return res.status(404).json({ mensaje: 'No encontrado' });
  res.json(p);
});

const PORT = 4300;
app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}`));
