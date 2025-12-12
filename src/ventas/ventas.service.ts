import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Boleta } from './entities/boleta.entity';
import { Producto } from '../productos/entities/producto.entity';
import { DetalleBoleta } from './entities/detalle-boleta.entity';
import { User } from '../users/entities/user.entity';
import { CreateVentaDto } from './dto/create-venta.dto';
import { UpdateVentaDto } from './dto/update-venta.dto';
import { FiltroVentasDto } from './dto/filtro-ventas.dto';
@Injectable()
export class VentasService {
  constructor(
    @InjectRepository(Boleta) private boletaRepo: Repository<Boleta>,
    @InjectRepository(Producto) private productoRepo: Repository<Producto>,
    private dataSource: DataSource,
  ) {}
  async crearVenta(dto: CreateVentaDto, userData: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const usuarioId = userData?.id || userData?.sub || null;
      if (!usuarioId && (!dto.clienteNombre || !dto.clienteEmail)) {
        throw new BadRequestException('Los campos clienteNombre y clienteEmail son obligatorios para compras como invitado');
      }
      let totalVenta = 0;
      const detalles: DetalleBoleta[] = [];
      for (const item of dto.items) {
        const producto = await this.productoRepo.findOneBy({ id: item.productoId });
        if (!producto) {
          throw new BadRequestException(`Producto ID ${item.productoId} no existe`);
        }
        if (producto.stock < item.cantidad) {
          throw new BadRequestException(`Sin stock: ${producto.nombre} (Quedan ${producto.stock})`);
        }
        producto.stock -= item.cantidad;
        await queryRunner.manager.save(producto);
        const detalle = new DetalleBoleta();
        detalle.producto = producto;
        detalle.cantidad = item.cantidad;
        detalle.precioUnitario = producto.precio;
        detalle.subtotal = item.cantidad * producto.precio;
        detalles.push(detalle);
        totalVenta += detalle.subtotal;
      }
      const boleta = new Boleta();
      if (usuarioId) {
        boleta.usuario = { id: usuarioId } as User;
        if (userData?.name) boleta.clienteNombre = userData.name;
        if (userData?.email) boleta.clienteEmail = userData.email;
        if (userData?.rut) boleta.clienteRut = userData.rut;
        if (userData?.telefono) boleta.clienteTelefono = userData.telefono;
      }
      if (dto.clienteNombre) boleta.clienteNombre = dto.clienteNombre;
      if (dto.clienteEmail) boleta.clienteEmail = dto.clienteEmail;
      if (dto.clienteTelefono) boleta.clienteTelefono = dto.clienteTelefono;
      if (dto.clienteRut) boleta.clienteRut = dto.clienteRut;
      if (dto.direccionDespacho) boleta.direccionDespacho = dto.direccionDespacho;
      boleta.medioPago = dto.medioPago;
      boleta.tipoEntrega = dto.tipoEntrega || ('ENVIO' as any);
      if (dto.notasCliente) boleta.notasCliente = dto.notasCliente;
      const costoEnvio = boleta.tipoEntrega === 'ENVIO' ? 3000 : 0;
      boleta.costoEnvio = costoEnvio;
      const totalConEnvio = totalVenta + costoEnvio;
      boleta.total = totalConEnvio;
      boleta.neto = Math.round(totalConEnvio / 1.19);
      boleta.iva = totalConEnvio - boleta.neto;
      boleta.numeroBoleta = this.generarNumeroBoleta();
      const guardada = await queryRunner.manager.save(boleta);
      for (const detalle of detalles) {
        detalle.boleta = guardada;
      }
      await queryRunner.manager.save(detalles);
      await queryRunner.commitTransaction();
      return this.transformarBoleta(await this.findOne(guardada.id));
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async update(id: number, dto: UpdateVentaDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const venta = await this.findOne(id);
      if (dto.items && dto.items.length > 0) {
        for (const det of venta.detalles) {
          if (det.producto) {
            det.producto.stock += det.cantidad;
            await queryRunner.manager.save(det.producto);
          }
        }
        await queryRunner.manager.delete(DetalleBoleta, { boleta: { id: venta.id } });
        let nuevoTotal = 0;
        const nuevosDetalles: DetalleBoleta[] = [];
        for (const item of dto.items) {
          const prod = await this.productoRepo.findOneBy({ id: item.productoId });
          if (!prod) throw new BadRequestException(`Producto ${item.productoId} no existe`);
          if (prod.stock < item.cantidad) throw new BadRequestException(`Stock insuficiente: ${prod.nombre}`);
          prod.stock -= item.cantidad;
          await queryRunner.manager.save(prod);
          const det = new DetalleBoleta();
          det.producto = prod;
          det.cantidad = item.cantidad;
          det.precioUnitario = prod.precio;
          det.subtotal = item.cantidad * prod.precio;
          det.boleta = venta;
          nuevosDetalles.push(det);
          nuevoTotal += det.subtotal;
        }
        venta.total = nuevoTotal;
        venta.neto = Math.round(nuevoTotal / 1.19);
        venta.iva = nuevoTotal - venta.neto;
        venta.detalles = nuevosDetalles;
        await queryRunner.manager.save(nuevosDetalles);
      }
      if (dto.medioPago) venta.medioPago = dto.medioPago;
      await queryRunner.manager.save(venta);
      await queryRunner.commitTransaction();
      return this.transformarBoleta(await this.findOne(id));
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async findByEmail(email: string) {
    const query = this.boletaRepo.createQueryBuilder('boleta')
      .leftJoinAndSelect('boleta.usuario', 'usuario')
      .leftJoinAndSelect('boleta.detalles', 'detalles')
      .leftJoinAndSelect('detalles.producto', 'producto')
      .leftJoinAndSelect('producto.categoria', 'categoria')
      .where('boleta.clienteEmail = :email', { email })
      .orWhere('usuario.email = :email', { email })
      .orderBy('boleta.createdAt', 'DESC');
    const ventas = await query.getMany();
    return {
      email,
      totalPedidos: ventas.length,
      pedidos: ventas.map(v => this.transformarBoleta(v)),
    };
  }
  async findMySales(usuarioId: number, filtros?: FiltroVentasDto) {
    if (!usuarioId) return [];
    const query = this.boletaRepo.createQueryBuilder('boleta')
      .leftJoinAndSelect('boleta.usuario', 'usuario')
      .leftJoinAndSelect('boleta.detalles', 'detalles')
      .leftJoinAndSelect('detalles.producto', 'producto')
      .leftJoinAndSelect('producto.categoria', 'categoria')
      .where('usuario.id = :usuarioId', { usuarioId })
      .orderBy('boleta.createdAt', 'DESC');
    if (filtros?.estado) {
      query.andWhere('boleta.estado = :estado', { estado: filtros.estado });
    }
    if (filtros?.startDate && filtros?.endDate) {
      query.andWhere('boleta.created_at >= :inicio', { inicio: `${filtros.startDate} 00:00:00` })
        .andWhere('boleta.created_at <= :fin', { fin: `${filtros.endDate} 23:59:59` });
    } else if (filtros?.fecha) {
      query.andWhere('DATE(boleta.created_at) = :fecha', { fecha: filtros.fecha });
    }
    const ventas = await query.getMany();
    return ventas.map(v => this.transformarBoleta(v));
  }
  async findMyOrder(pedidoId: number, usuarioId: number) {
    const pedido = await this.boletaRepo.findOne({
      where: { id: pedidoId },
      relations: ['usuario', 'detalles', 'detalles.producto', 'detalles.producto.categoria'],
    });
    if (!pedido) {
      throw new NotFoundException('Pedido no encontrado');
    }
    if (pedido.usuario && pedido.usuario.id !== usuarioId) {
      throw new BadRequestException('No puedes ver un pedido que no es tuyo');
    }
    return this.transformarBoleta(pedido);
  }
  async findClienteHistorial(clienteId: number, filtros?: FiltroVentasDto) {
    const query = this.boletaRepo.createQueryBuilder('boleta')
      .leftJoinAndSelect('boleta.usuario', 'usuario')
      .leftJoinAndSelect('boleta.detalles', 'detalles')
      .leftJoinAndSelect('detalles.producto', 'producto')
      .leftJoinAndSelect('producto.categoria', 'categoria')
      .where('usuario.id = :clienteId', { clienteId })
      .orderBy('boleta.createdAt', 'DESC');
    if (filtros?.estado) {
      query.andWhere('boleta.estado = :estado', { estado: filtros.estado });
    }
    if (filtros?.startDate && filtros?.endDate) {
      query.andWhere('boleta.created_at >= :inicio', { inicio: `${filtros.startDate} 00:00:00` })
        .andWhere('boleta.created_at <= :fin', { fin: `${filtros.endDate} 23:59:59` });
    } else if (filtros?.fecha) {
      query.andWhere('DATE(boleta.created_at) = :fecha', { fecha: filtros.fecha });
    }
    const ventas = await query.getMany();
    return {
      clienteId,
      totalPedidos: ventas.length,
      pedidos: ventas.map(v => this.transformarBoleta(v)),
    };
  }
  async findAllAdmin(filtros: FiltroVentasDto) {
    const query = this.boletaRepo.createQueryBuilder('boleta')
      .leftJoinAndSelect('boleta.usuario', 'usuario')
      .leftJoinAndSelect('boleta.detalles', 'detalles')
      .leftJoinAndSelect('detalles.producto', 'producto')
      .leftJoinAndSelect('producto.categoria', 'categoria')
      .orderBy('boleta.createdAt', 'DESC');
    if (filtros.estado) {
      query.andWhere('boleta.estado = :estado', { estado: filtros.estado });
    }
    if (filtros.usuarioId) {
      query.andWhere('usuario.id = :usuarioId', { usuarioId: filtros.usuarioId });
    }
    if (filtros.startDate && filtros.endDate) {
      query.andWhere('boleta.created_at >= :inicio', { inicio: `${filtros.startDate} 00:00:00` })
        .andWhere('boleta.created_at <= :fin', { fin: `${filtros.endDate} 23:59:59` });
    } else if (filtros.fecha) {
      query.andWhere('DATE(boleta.created_at) = :fecha', { fecha: filtros.fecha });
    }
    const resultados = await query.getMany();
    return resultados.map(v => this.transformarBoleta(v));
  }
  async remove(id: number) {
    const venta = await this.findOne(id);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      for (const detalle of venta.detalles) {
        if (detalle.producto) {
          detalle.producto.stock += detalle.cantidad;
          await queryRunner.manager.save(detalle.producto);
        }
      }
      await queryRunner.manager.remove(venta);
      await queryRunner.commitTransaction();
      return { message: `Venta #${id} eliminada` };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async findOne(id: number) {
    const venta = await this.boletaRepo.findOne({
      where: { id },
      relations: ['usuario', 'detalles', 'detalles.producto', 'detalles.producto.categoria'],
    });
    if (!venta) throw new NotFoundException('Venta no encontrada');
    return venta;
  }
  async cambiarEstado(id: number, nuevoEstado: string) {
    const venta = await this.boletaRepo.findOne({
      where: { id },
      relations: ['usuario', 'detalles', 'detalles.producto', 'detalles.producto.categoria'],
    });
    if (!venta) {
      throw new NotFoundException('Venta no encontrada');
    }
    venta.estado = nuevoEstado as any;
    const ventaActualizada = await this.boletaRepo.save(venta);
    const ventaCompleta = await this.boletaRepo.findOne({
      where: { id },
      relations: ['usuario', 'detalles', 'detalles.producto', 'detalles.producto.categoria'],
    });
    if (!ventaCompleta) {
      throw new NotFoundException('Error al obtener venta actualizada');
    }
    return this.transformarBoleta(ventaCompleta);
  }
  async cancelarPedido(id: number, usuarioId: number) {
    const venta = await this.findOne(id);
    if (venta.usuario && venta.usuario.id !== usuarioId) {
      throw new BadRequestException('No puedes cancelar un pedido que no es tuyo');
    }
    if (venta.estado !== 'PENDIENTE' && venta.estado !== 'CONFIRMADO') {
      throw new BadRequestException('Solo puedes cancelar pedidos PENDIENTES o CONFIRMADOS');
    }
    const fechaPedido = new Date(venta.createdAt);
    const hoy = new Date();
    const esMismoDia = fechaPedido.toDateString() === hoy.toDateString();
    if (!esMismoDia) {
      throw new BadRequestException('Solo puedes cancelar pedidos el mismo día de la compra');
    }
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      for (const detalle of venta.detalles) {
        if (detalle.producto) {
          detalle.producto.stock += detalle.cantidad;
          await queryRunner.manager.save(detalle.producto);
        }
      }
      venta.estado = 'CANCELADO' as any;
      await queryRunner.manager.save(venta);
      await queryRunner.commitTransaction();
      return this.transformarBoleta(venta);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async getVentasMensuales(year: number) {
    const ventas = await this.boletaRepo
      .createQueryBuilder('boleta')
      .select('MONTH(boleta.created_at)', 'mes')
      .addSelect('COUNT(boleta.id)', 'totalPedidos')
      .addSelect('SUM(boleta.total)', 'totalVentas')
      .where('YEAR(boleta.created_at) = :year', { year })
      .groupBy('MONTH(boleta.created_at)')
      .orderBy('mes', 'ASC')
      .getRawMany();
    const meses = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return ventas.map(v => ({
      mes: meses[v.mes - 1],
      numeroMes: v.mes,
      totalPedidos: parseInt(v.totalPedidos),
      totalVentas: parseFloat(v.totalVentas) || 0,
    }));
  }
  async getEstadisticas() {
    const ventasTotal = await this.boletaRepo.count();
    const ventasPendientes = await this.boletaRepo.count({
      where: { estado: 'PENDIENTE' as any }
    });
    const resultado = await this.boletaRepo
      .createQueryBuilder('boleta')
      .select('SUM(boleta.total)', 'totalVentas')
      .getRawOne();
    const productosVendidos = await this.boletaRepo
      .createQueryBuilder('boleta')
      .leftJoin('boleta.detalles', 'detalle')
      .leftJoin('detalle.producto', 'producto')
      .select('producto.nombre', 'nombre')
      .addSelect('producto.id', 'id')
      .addSelect('SUM(detalle.cantidad)', 'cantidadVendida')
      .addSelect('SUM(detalle.subtotal)', 'totalGenerado')
      .groupBy('producto.id')
      .orderBy('cantidadVendida', 'DESC')
      .limit(10)
      .getRawMany();
    const clientesTop = await this.boletaRepo
      .createQueryBuilder('boleta')
      .leftJoin('boleta.usuario', 'usuario')
      .select('usuario.name', 'nombre')
      .addSelect('usuario.email', 'email')
      .addSelect('COUNT(boleta.id)', 'totalCompras')
      .addSelect('SUM(boleta.total)', 'totalGastado')
      .where('usuario.id IS NOT NULL')
      .groupBy('usuario.id')
      .orderBy('totalCompras', 'DESC')
      .limit(10)
      .getRawMany();
    return {
      ventasTotal,
      ventasPendientes,
      ingresosTotales: resultado?.totalVentas || 0,
      productosVendidos,
      clientesTop,
    };
  }
  private transformarBoleta(boleta: Boleta) {
    const detalles = boleta.detalles || [];
    const subtotal = detalles.reduce((sum, d) => sum + (d.subtotal || 0), 0);
    const costoEnvio = boleta.costoEnvio ?? 0;
    const montoTotal = boleta.total ?? (subtotal + costoEnvio);
    return {
      id: boleta.id,
      boleta: boleta.numeroBoleta || 'Sin folio',
      numeroBoleta: boleta.numeroBoleta || 'Sin folio',
      estadoPedido: boleta.estado || 'PENDIENTE',
      estado: boleta.estado || 'PENDIENTE',
      tipoEntrega: boleta.tipoEntrega || 'ENVIO',
      metodoPago: boleta.medioPago, 
      medioPago: boleta.medioPago,   
      notasCliente: boleta.notasCliente,
      fechaEstimadaEntrega: boleta.fechaEstimadaEntrega,
      direccionDespacho: boleta.direccionDespacho || 'Sin dirección',
      cliente: {
        id: boleta.usuario?.id,
        nombre: boleta.clienteNombre || boleta.usuario?.name || 'Invitado',
        name: boleta.clienteNombre || boleta.usuario?.name || 'Invitado',
        rut: boleta.clienteRut || boleta.usuario?.rut || 'Sin RUT',
        email: boleta.clienteEmail || boleta.usuario?.email || 'Sin email',
        telefono: boleta.clienteTelefono || boleta.usuario?.telefono || 'Sin teléfono',
        direccion: boleta.direccionDespacho || 'Sin dirección',
        esUsuarioRegistrado: !!boleta.usuario,
      },
      detalles: detalles.map(d => ({
        id: d.id,
        productoId: d.producto?.id,
        cantidad: d.cantidad,
        precioUnitario: d.precioUnitario,
        subtotal: d.subtotal,
        producto: {
          id: d.producto?.id,
          nombre: d.producto?.nombre || 'Producto eliminado',
          precio: d.producto?.precio || d.precioUnitario,
          imagen: d.producto?.imagen || null,
          stock: d.producto?.stock,
        },
      })),
      items: detalles.map(d => ({
        productoId: d.producto?.id,
        producto: d.producto?.nombre || 'Producto eliminado',
        imagen: d.producto?.imagen || null,
        cantidad: d.cantidad,
        precioUnitario: d.precioUnitario,
        subtotal: d.subtotal,
      })),
      subtotal: subtotal,
      neto: boleta.neto ?? Math.round(montoTotal / 1.19),
      iva: boleta.iva ?? (montoTotal - Math.round(montoTotal / 1.19)),
      costoEnvio: costoEnvio,
      montoTotal: montoTotal,
      total: montoTotal,
      fecha: boleta.createdAt,
      createdAt: boleta.createdAt,
      updatedAt: boleta.updatedAt,
    };
  }
  private generarNumeroBoleta(): string {
    const fecha = new Date();
    const timestamp = fecha.getTime();
    const random = Math.floor(Math.random() * 1000);
    return `BOL-${timestamp}-${random}`;
  }
}
