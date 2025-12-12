import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resena } from '../entities/resena.entity';
import { Producto } from '../entities/producto.entity';
import { User } from '../../users/entities/user.entity';
import { CreateResenaDto } from './dto/create-resena.dto';
@Injectable()
export class ResenasService {
  constructor(
    @InjectRepository(Resena) private resenaRepo: Repository<Resena>,
    @InjectRepository(Producto) private productoRepo: Repository<Producto>,
  ) {}
  async create(dto: CreateResenaDto, usuarioId: number) {
    const producto = await this.productoRepo.findOneBy({ id: dto.productoId });
    if (!producto) {
      throw new NotFoundException('Producto no encontrado');
    }
    const resena = this.resenaRepo.create({
      calificacion: dto.calificacion,
      comentario: dto.comentario,
      producto: producto,
      usuario: { id: usuarioId } as User,
    });
    return await this.resenaRepo.save(resena);
  }
  async findByProducto(productoId: number) {
    return await this.resenaRepo.find({
      where: { producto: { id: productoId } },
      relations: ['usuario'],
      order: { createdAt: 'DESC' },
    });
  }
  async remove(id: number) {
    const resena = await this.resenaRepo.findOneBy({ id });
    if (!resena) {
      throw new NotFoundException('Reseña no encontrada');
    }
    await this.resenaRepo.remove(resena);
    return { message: 'Reseña eliminada' };
  }
}
