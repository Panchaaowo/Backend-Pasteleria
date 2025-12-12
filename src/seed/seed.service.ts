import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as bcryptjs from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { Categoria } from '../categorias/entities/categoria.entity';
import { Producto } from '../productos/entities/producto.entity';
import { Boleta } from '../ventas/entities/boleta.entity';
import { DetalleBoleta } from '../ventas/entities/detalle-boleta.entity';
import { Resena } from '../productos/entities/resena.entity';
import { UserRole } from '../common/enums/roles.enum';
import { EstadoPedido, TipoEntrega, MedioPago } from '../ventas/enum/medio-pago.enum';
@Injectable()
export class SeedService {
  private readonly logger = new Logger('SeedService');
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Categoria) private readonly categoriaRepo: Repository<Categoria>,
    @InjectRepository(Producto) private readonly productoRepo: Repository<Producto>,
    @InjectRepository(Boleta) private readonly boletaRepo: Repository<Boleta>,
    @InjectRepository(DetalleBoleta) private readonly detalleRepo: Repository<DetalleBoleta>,
    @InjectRepository(Resena) private readonly resenaRepo: Repository<Resena>,
    private dataSource: DataSource,
  ) {}
  async ejecutarSeed() {
    await this.limpiarBaseDeDatos();
    const usuarios = await this.crearUsuarios();
    const productos = await this.crearCategoriasYProductos();
    await this.crearResenas(usuarios, productos);
    await this.crearVentasEjemplo(usuarios, productos);
    return { message: 'SEED EJECUTADO: Pastelería 1000 Sabores cargada 🍰🧁' };
  }
  async limpiarBaseDeDatos() {
    this.logger.warn('🧹 Limpiando base de datos...');
    await this.dataSource.query('SET FOREIGN_KEY_CHECKS = 0');
    await this.resenaRepo.query('TRUNCATE TABLE resenas');
    await this.detalleRepo.query('TRUNCATE TABLE detalle_boletas');
    await this.boletaRepo.query('TRUNCATE TABLE boletas');
    await this.productoRepo.query('TRUNCATE TABLE productos');
    await this.categoriaRepo.query('TRUNCATE TABLE categorias');
    await this.userRepo.query('TRUNCATE TABLE users');
    await this.dataSource.query('SET FOREIGN_KEY_CHECKS = 1');
  }
  async crearUsuarios() {
    const passwordAdmin = await bcryptjs.hash('admin123', 10);
    const admin = await this.userRepo.save({ 
      name: 'Admin Pastelería 1000 Sabores', 
      rut: '1-9', 
      email: 'admin@1000sabores.cl',
      telefono: '+56912345678',
      password: passwordAdmin, 
      rol: UserRole.ADMIN,
      esSuperAdmin: true 
    });
    const passwordCliente = await bcryptjs.hash('cliente123', 10);
    const cliente1 = await this.userRepo.save({
      name: 'María González',
      rut: '12345678-9',
      email: 'maria@gmail.com',
      telefono: '+56987654321',
      password: passwordCliente,
      rol: UserRole.CLIENTE
    });
    const cliente2 = await this.userRepo.save({
      name: 'Pedro Silva',
      rut: '98765432-1',
      email: 'pedro@gmail.com',
      telefono: '+56911223344',
      password: passwordCliente,
      rol: UserRole.CLIENTE
    });
    this.logger.log('✅ Usuarios creados');
    return { admin, cliente1, cliente2 };
  }
  async crearCategoriasYProductos() {
    const categoriasMap = {};
    const categoriasData = [
      { id: 'tortas-cuadradas', nombre: 'Tortas Cuadradas', desc: 'Deliciosas tortas rectangulares' },
      { id: 'tortas-circulares', nombre: 'Tortas Circulares', desc: 'Clásicas y redondas' },
      { id: 'postres-individuales', nombre: 'Postres Individuales', desc: 'Para un antojo personal' },
      { id: 'sin-azucar', nombre: 'Sin Azúcar', desc: 'Dulzura sin culpa' },
      { id: 'pasteleria-tradicional', nombre: 'Pastelería Tradicional', desc: 'Sabores de siempre' },
      { id: 'sin-gluten', nombre: 'Sin Gluten', desc: 'Apto para celíacos' },
      { id: 'vegana', nombre: 'Vegana', desc: 'Sin ingredientes animales' },
      { id: 'tortas-especiales', nombre: 'Tortas Especiales', desc: 'Para grandes celebraciones' },
    ];
    for (const cat of categoriasData) {
      const nuevaCat = await this.categoriaRepo.save({ nombre: cat.nombre, descripcion: cat.desc });
      categoriasMap[cat.id] = nuevaCat;
    }
    const productos = [
        { category: 'tortas-cuadradas', name: 'Torta Cuadrada de Chocolate', price: 45000, image: '/public/TortaChocolate.png', stock: 10, desc: 'Deliciosa torta de chocolate con cobertura de ganache' },
        { category: 'tortas-cuadradas', name: 'Torta Cuadrada de Frutas', price: 50000, image: '/public/TortaFrutas.png', stock: 8, desc: 'Torta decorada con frutas frescas de temporada' },
        { category: 'tortas-circulares', name: 'Torta Circular de Vainilla', price: 40000, image: '/public/TortaVainilla.png', stock: 12, desc: 'Clásica torta de vainilla suave y esponjosa' },
        { category: 'tortas-circulares', name: 'Torta Circular de Manjar', price: 42000, image: '/public/TortaManjar.png', stock: 10, desc: 'Irresistible torta rellena con manjar casero' },
        { category: 'postres-individuales', name: 'Mousse de Chocolate', price: 5000, image: '/public/MousseChocolate.png', stock: 50, desc: 'Suave mousse de chocolate belga' },
        { category: 'postres-individuales', name: 'Tiramisú Clásico', price: 5500, image: '/public/Tiramisu.png', stock: 40, desc: 'Postre italiano con café y mascarpone' },
        { category: 'sin-azucar', name: 'Torta Sin Azúcar de Naranja', price: 48000, image: '/public/TortaNaranja.png', stock: 5, desc: 'Torta endulzada con stevia y naranja natural' },
        { category: 'sin-azucar', name: 'Cheesecake Sin Azúcar', price: 47000, image: '/public/Cheesecake.png', stock: 7, desc: 'Cheesecake cremoso sin azúcar añadida' },
        { category: 'pasteleria-tradicional', name: 'Empanada de Manzana', price: 3000, image: '/public/Empanada.png', stock: 30, desc: 'Empanada horneada rellena de manzana' },
        { category: 'pasteleria-tradicional', name: 'Tarta de Santiago', price: 6000, image: '/public/TartaSantiago.png', stock: 15, desc: 'Tradicional tarta española de almendra' },
        { category: 'sin-gluten', name: 'Brownie Sin Gluten', price: 4000, image: '/public/Brownie.png', stock: 25, desc: 'Brownie de chocolate apto para celíacos' },
        { category: 'sin-gluten', name: 'Pan Sin Gluten', price: 3500, image: '/public/Pan.png', stock: 20, desc: 'Pan artesanal libre de gluten' },
        { category: 'vegana', name: 'Torta Vegana de Chocolate', price: 50000, image: '/public/VeganaChocolate.png', stock: 6, desc: 'Torta 100% vegana sin ingredientes animales' },
        { category: 'vegana', name: 'Galletas Veganas de Avena', price: 4500, image: '/public/GalletasAvena.png', stock: 40, desc: 'Galletas crujientes de avena veganas' },
        { category: 'tortas-especiales', name: 'Torta Especial de Cumpleaños', price: 55000, image: '/public/TortaCumpleaños.png', stock: 3, desc: 'Torta personalizable para cumpleaños' },
        { category: 'tortas-especiales', name: 'Torta Especial de Boda', price: 60000, image: '/public/TortaBoda.png', stock: 2, desc: 'Elegante torta de varios pisos para bodas' }
    ];
    const productosGuardados: Producto[] = [];
    for (const p of productos) {
      const producto = await this.productoRepo.save({
        nombre: p.name,
        precio: p.price,
        stock: p.stock,
        imagen: p.image,
        descripcion: p.desc,
        categoria: categoriasMap[p.category],
      });
      productosGuardados.push(producto);
    }
    this.logger.log('✅ Inventario de Pastelería cargado');
    return productosGuardados;
  }
  async crearResenas(usuarios: any, productos: Producto[]) {
    const resenas = [
      { producto: productos[0], usuario: usuarios.cliente1, calificacion: 5, comentario: 'Excelente torta de chocolate, muy recomendada para celebraciones' },
      { producto: productos[0], usuario: usuarios.cliente2, calificacion: 5, comentario: 'La mejor torta de chocolate que he probado, super húmeda y sabrosa' },
      { producto: productos[2], usuario: usuarios.cliente1, calificacion: 4, comentario: 'Muy rica la torta de vainilla, perfecta para el té' },
      { producto: productos[4], usuario: usuarios.cliente2, calificacion: 5, comentario: 'El mousse de chocolate es increíble, suave y con buen sabor' },
      { producto: productos[4], usuario: usuarios.cliente1, calificacion: 4, comentario: 'Delicioso mousse, aunque me gustaría que fuera un poco más grande' },
      { producto: productos[5], usuario: usuarios.cliente2, calificacion: 5, comentario: 'El tiramisú es auténtico, me recuerda a Italia' },
      { producto: productos[8], usuario: usuarios.cliente1, calificacion: 4, comentario: 'Buenas empanadas caseras, el relleno de manzana está perfecto' },
      { producto: productos[12], usuario: usuarios.cliente2, calificacion: 5, comentario: 'Perfecta torta vegana, no se nota que no tiene huevo ni lácteos' },
    ];
    for (const r of resenas) {
      await this.resenaRepo.save(r);
    }
    this.logger.log('✅ Reseñas creadas');
  }
  async crearVentasEjemplo(usuarios: any, productos: Producto[]) {
    const venta1: Partial<Boleta> = {
      numeroBoleta: 'BOL-2024-001',
      estado: EstadoPedido.PENDIENTE,
      tipoEntrega: TipoEntrega.ENVIO,
      medioPago: MedioPago.CREDITO,
      clienteNombre: usuarios.cliente1.name,
      clienteEmail: usuarios.cliente1.email,
      clienteRut: usuarios.cliente1.rut,
      clienteTelefono: usuarios.cliente1.telefono,
      direccionDespacho: 'Av. Providencia 1234, Santiago',
      notasCliente: 'Entregar entre 10:00 y 14:00',
      costoEnvio: 3000,
      neto: 90000,
      iva: 17100,
      total: 110100,
      usuario: usuarios.cliente1,
    };
    const boletaGuardada1 = await this.boletaRepo.save(this.boletaRepo.create(venta1));
    const detalle1: Partial<DetalleBoleta> = {
      cantidad: 2,
      precioUnitario: 45000,
      subtotal: 90000,
      producto: productos[0],
      boleta: boletaGuardada1,
    };
    await this.detalleRepo.save(this.detalleRepo.create(detalle1));
    const venta2: Partial<Boleta> = {
      numeroBoleta: 'BOL-2024-002',
      estado: EstadoPedido.CONFIRMADO,
      tipoEntrega: TipoEntrega.RETIRO,
      medioPago: MedioPago.DEBITO,
      clienteNombre: usuarios.cliente2.name,
      clienteEmail: usuarios.cliente2.email,
      clienteRut: usuarios.cliente2.rut,
      clienteTelefono: usuarios.cliente2.telefono,
      direccionDespacho: undefined,
      notasCliente: 'Retiro en local central',
      costoEnvio: 0,
      neto: 55500,
      iva: 10545,
      total: 66045,
      usuario: usuarios.cliente2,
    };
    const boletaGuardada2 = await this.boletaRepo.save(this.boletaRepo.create(venta2));
    const detalle2a: Partial<DetalleBoleta> = {
      cantidad: 1,
      precioUnitario: 50000,
      subtotal: 50000,
      producto: productos[1],
      boleta: boletaGuardada2,
    };
    const detalle2b: Partial<DetalleBoleta> = {
      cantidad: 1,
      precioUnitario: 5500,
      subtotal: 5500,
      producto: productos[5],
      boleta: boletaGuardada2,
    };
    await this.detalleRepo.save([this.detalleRepo.create(detalle2a), this.detalleRepo.create(detalle2b)]);
    const venta3: Partial<Boleta> = {
      numeroBoleta: 'BOL-2024-003',
      estado: EstadoPedido.EN_PREPARACION, 
      tipoEntrega: TipoEntrega.ENVIO,
      medioPago: MedioPago.CREDITO,
      clienteNombre: 'Ana Martínez',
      clienteEmail: 'ana.invitada@gmail.com',
      clienteRut: undefined,
      clienteTelefono: '+56998877665',
      direccionDespacho: 'Los Leones 456, Providencia',
      notasCliente: 'Dejar en conserjería',
      costoEnvio: 3000,
      neto: 40000,
      iva: 7600,
      total: 50600,
      usuario: undefined,
    };
    const boletaGuardada3 = await this.boletaRepo.save(this.boletaRepo.create(venta3));
    const detalle3: Partial<DetalleBoleta> = {
      cantidad: 1,
      precioUnitario: 40000,
      subtotal: 40000,
      producto: productos[2],
      boleta: boletaGuardada3,
    };
    await this.detalleRepo.save(this.detalleRepo.create(detalle3));
    const venta4: Partial<Boleta> = {
      numeroBoleta: 'BOL-2024-004',
      estado: EstadoPedido.ENTREGADO,
      tipoEntrega: TipoEntrega.ENVIO,
      medioPago: MedioPago.CREDITO,
      clienteNombre: usuarios.cliente1.name,
      clienteEmail: usuarios.cliente1.email,
      clienteRut: usuarios.cliente1.rut,
      clienteTelefono: usuarios.cliente1.telefono,
      direccionDespacho: 'Av. Providencia 1234, Santiago',
      notasCliente: undefined,
      costoEnvio: 3000,
      neto: 20000,
      iva: 3800,
      total: 26800,
      usuario: usuarios.cliente1,
    };
    const boletaGuardada4 = await this.boletaRepo.save(this.boletaRepo.create(venta4));
    const detalle4a: Partial<DetalleBoleta> = {
      cantidad: 2,
      precioUnitario: 5000,
      subtotal: 10000,
      producto: productos[4],
      boleta: boletaGuardada4,
    };
    const detalle4b: Partial<DetalleBoleta> = {
      cantidad: 2,
      precioUnitario: 5000,
      subtotal: 10000,
      producto: productos[4],
      boleta: boletaGuardada4,
    };
    await this.detalleRepo.save([this.detalleRepo.create(detalle4a), this.detalleRepo.create(detalle4b)]);
    this.logger.log('✅ Ventas de ejemplo creadas (4 pedidos con diferentes estados)');
  }
}
