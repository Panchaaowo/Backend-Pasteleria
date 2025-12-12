import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { AbstractEntity } from '../../common/abstract.entity';
import { User } from '../../users/entities/user.entity';
import { DetalleBoleta } from './detalle-boleta.entity';
import { MedioPago, EstadoPedido, TipoEntrega } from '../enum/medio-pago.enum';
@Entity('boletas')
export class Boleta extends AbstractEntity {
  @Column({ unique: true, nullable: true })
  numeroBoleta: string;
  @Column('int')
  total: number;
  @Column('int')
  neto: number;
  @Column('int')
  iva: number;
  @Column({ type: 'enum', enum: MedioPago, default: MedioPago.CREDITO })
  medioPago: MedioPago;
  @Column({ type: 'enum', enum: EstadoPedido })
  estado: EstadoPedido;
  @Column({ type: 'enum', enum: TipoEntrega, default: TipoEntrega.ENVIO })
  tipoEntrega: TipoEntrega;
  @Column({ nullable: true })
  clienteNombre: string;
  @Column({ nullable: true })
  clienteEmail: string;
  @Column({ nullable: true })
  clienteTelefono: string;
  @Column({ nullable: true })
  clienteRut: string;
  @Column({ type: 'text', nullable: true })
  direccionDespacho: string;
  @Column({ type: 'text', nullable: true })
  notasCliente: string;
  @Column({ type: 'int', default: 0 })
  costoEnvio: number;
  @Column({ type: 'timestamp', nullable: true })
  fechaEstimadaEntrega: Date;
  @ManyToOne(() => User, (user) => user.ventas, { nullable: true })
  usuario: User;
  @OneToMany(() => DetalleBoleta, (detalle) => detalle.boleta, { cascade: true })
  detalles: DetalleBoleta[];
}
