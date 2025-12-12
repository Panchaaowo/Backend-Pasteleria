import { Column, Entity, OneToMany } from 'typeorm';
import { AbstractEntity } from '../../common/abstract.entity';
import { UserRole } from '../../common/enums/roles.enum';
import { Boleta } from '../../ventas/entities/boleta.entity';
@Entity('users')
export class User extends AbstractEntity {
  @Column()
  name: string;
  @Column({ unique: true, nullable: true })
  rut: string;
  @Column({ unique: true })
  email: string;
  @Column()
  password: string;
  @Column({ type: 'enum', enum: UserRole, default: UserRole.CLIENTE })
  rol: UserRole;
  @Column({ nullable: true })
  telefono: string;
  @Column({ default: true })
  isActive: boolean;
  @Column({ default: false })
  esSuperAdmin: boolean; 
  @OneToMany(() => Boleta, (boleta) => boleta.usuario)
  ventas: Boleta[];
}
