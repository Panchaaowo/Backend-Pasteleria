import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from './entities/producto.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Categoria } from '../categorias/entities/categoria.entity';
import { ConflictException, InternalServerErrorException } from '@nestjs/common';
@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(Producto) private readonly productoRepo: Repository<Producto>,
    @InjectRepository(Categoria) private readonly categoriaRepo: Repository<Categoria>,
  ) {}
  async create(dto: CreateProductoDto) {
    const categoria = await this.categoriaRepo.findOneBy({ id: dto.categoriaId });
    if (!categoria) throw new NotFoundException('Categoría no encontrada');
    const producto = this.productoRepo.create({
      ...dto,
      categoria,
    });
    return await this.productoRepo.save(producto);
  }
  async findAll(filtros?: {
    busqueda?: string;
    categoriaId?: number;
    precioMin?: number;
    precioMax?: number;
    orden?: 'precio_asc' | 'precio_desc' | 'nombre_asc' | 'nombre_desc';
    pagina?: number;
    limite?: number;
  }) {
    const query = this.productoRepo.createQueryBuilder('producto')
      .leftJoinAndSelect('producto.categoria', 'categoria')
      .leftJoinAndSelect('producto.resenas', 'resenas');
    if (filtros?.busqueda) {
      query.andWhere('(producto.nombre LIKE :busqueda OR producto.descripcion LIKE :busqueda)', {
        busqueda: `%${filtros.busqueda}%`,
      });
    }
    if (filtros?.categoriaId) {
      query.andWhere('categoria.id = :categoriaId', { categoriaId: filtros.categoriaId });
    }
    if (filtros?.precioMin) {
      query.andWhere('producto.precio >= :precioMin', { precioMin: filtros.precioMin });
    }
    if (filtros?.precioMax) {
      query.andWhere('producto.precio <= :precioMax', { precioMax: filtros.precioMax });
    }
    switch (filtros?.orden) {
      case 'precio_asc':
        query.orderBy('producto.precio', 'ASC');
        break;
      case 'precio_desc':
        query.orderBy('producto.precio', 'DESC');
        break;
      case 'nombre_asc':
        query.orderBy('producto.nombre', 'ASC');
        break;
      case 'nombre_desc':
        query.orderBy('producto.nombre', 'DESC');
        break;
      default:
        query.orderBy('producto.createdAt', 'DESC');
    }
    const pagina = filtros?.pagina || 1;
    const limite = filtros?.limite || 20;
    const skip = (pagina - 1) * limite;
    query.skip(skip).take(limite);
    const [productos, total] = await query.getManyAndCount();
    return {
      productos,
      total,
      pagina,
      limite,
      totalPaginas: Math.ceil(total / limite),
    };
  }
  async findOne(id: number) {
    const producto = await this.productoRepo.findOne({
      where: { id },
      relations: ['categoria', 'resenas', 'resenas.usuario'],
    });
    if (!producto) throw new NotFoundException(`Producto #${id} no encontrado`);
    const promedioCalificacion = producto.resenas?.length > 0
      ? producto.resenas.reduce((sum, r) => sum + r.calificacion, 0) / producto.resenas.length
      : 0;
    return {
      ...producto,
      promedioCalificacion: Math.round(promedioCalificacion * 10) / 10,
      totalResenas: producto.resenas?.length || 0,
    };
  }
  async update(id: number, dto: UpdateProductoDto) {
    const producto = await this.findOne(id);
    if (dto.categoriaId) {
      const categoria = await this.categoriaRepo.findOneBy({ id: dto.categoriaId });
      if (!categoria) throw new NotFoundException('Categoría no encontrada');
      producto.categoria = categoria;
    }
    Object.assign(producto, dto);
    return await this.productoRepo.save(producto);
  }
 async remove(id: number) {
    const producto = await this.findOne(id);
    try {
      return await this.productoRepo.remove(producto);
    } catch (error) {
      if (error.errno === 1451 || error.code === '23503') {
        throw new ConflictException('No se puede eliminar: El producto tiene ventas registradas en el historial.');
      }
      throw new InternalServerErrorException('Error inesperado al eliminar producto');
    }
  }
}
