import { Module } from '@nestjs/common';
import { ProductosService } from './productos.service';
import { ProductosController } from './productos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Producto } from './entities/producto.entity';
import { Categoria } from 'src/categorias/entities/categoria.entity';
import { Resena } from './entities/resena.entity';
import { ResenasModule } from './resenas/resenas.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([Producto, Categoria, Resena]),
    ResenasModule,
  ],
  controllers: [ProductosController],
  providers: [ProductosService],
})
export class ProductosModule {}
