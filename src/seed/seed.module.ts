import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { SeedController } from './seed.controller';
import { User } from '../users/entities/user.entity';
import { Categoria } from '../categorias/entities/categoria.entity';
import { Producto } from '../productos/entities/producto.entity';
import { Boleta } from '../ventas/entities/boleta.entity';
import { DetalleBoleta } from '../ventas/entities/detalle-boleta.entity';
import { Resena } from '../productos/entities/resena.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User, 
      Categoria, 
      Producto, 
      Boleta, 
      DetalleBoleta,
      Resena
    ]),
  ],
  controllers: [SeedController],
  providers: [SeedService],
})
export class SeedModule {}
