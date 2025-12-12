import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResenasController } from './resenas.controller';
import { ResenasService } from './resenas.service';
import { Resena } from '../entities/resena.entity';
import { Producto } from '../entities/producto.entity';
@Module({
  imports: [TypeOrmModule.forFeature([Resena, Producto])],
  controllers: [ResenasController],
  providers: [ResenasService],
  exports: [ResenasService],
})
export class ResenasModule {}
