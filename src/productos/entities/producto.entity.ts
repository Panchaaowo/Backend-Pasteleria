import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { AbstractEntity } from '../../common/abstract.entity';
import { Categoria } from '../../categorias/entities/categoria.entity';
import { Resena } from './resena.entity';
@Entity('productos')
export class Producto extends AbstractEntity {
  @Column()
  nombre: string;
  @Column('int')
  precio: number;
  @Column('int')
  stock: number; 
  @Column({ type: 'text', nullable: true })
  imagen: string;
  @Column({ type: 'text', nullable: true })
  descripcion: string;
  @ManyToOne(() => Categoria, (categoria) => categoria.productos, { onDelete: 'SET NULL', nullable: true })
  categoria: Categoria;
  @OneToMany(() => Resena, (resena) => resena.producto)
  resenas: Resena[];
}
