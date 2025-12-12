import { Column, Entity, ManyToOne } from 'typeorm';
import { AbstractEntity } from '../../common/abstract.entity';
import { Producto } from './producto.entity';
import { User } from '../../users/entities/user.entity';
@Entity('resenas')
export class Resena extends AbstractEntity {
  @Column('int')
  calificacion: number;
  @Column('text')
  comentario: string;
  @ManyToOne(() => Producto, (producto) => producto.resenas)
  producto: Producto;
  @ManyToOne(() => User)
  usuario: User;
}
