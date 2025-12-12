import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import * as bcryptjs from 'bcryptjs'; 
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/uptate-user.dto';
import { Boleta } from '../ventas/entities/boleta.entity';
import { UserRole } from '../common/enums/roles.enum';
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Boleta)
    private readonly boletaRepository: Repository<Boleta>,
  ) {}
  async create(createUserDto: CreateUserDto) {
    const emailExists = await this.usersRepository.findOne({ 
      where: { email: createUserDto.email } 
    });
    if (emailExists) {
      throw new BadRequestException('El email ya está registrado en el sistema');
    }
    if (createUserDto.rut) {
      const rutExists = await this.usersRepository.findOne({ 
        where: { rut: createUserDto.rut } 
      });
      if (rutExists) {
        throw new BadRequestException('El RUT ya está registrado en el sistema');
      }
    }
    const hashedPassword = await bcryptjs.hash(createUserDto.password, 10);
    const rut = createUserDto.rut || `AUTO-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newUser = this.usersRepository.create({
      ...createUserDto,
      rut,
      password: hashedPassword,
      isActive: true,
      rol: createUserDto.rol || UserRole.CLIENTE,
    });
    const savedUser = await this.usersRepository.save(newUser);
    if (createUserDto.email) {
      const boletasInvitado = await this.boletaRepository.find({
        where: {
          clienteEmail: createUserDto.email,
          usuario: IsNull(),
        }
      });
      if (boletasInvitado.length > 0) {
        for (const boleta of boletasInvitado) {
          boleta.usuario = savedUser;
        }
        await this.boletaRepository.save(boletasInvitado);
      }
    }
    return savedUser;
  }
  async findAll() {
    return await this.usersRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' }
    });
  }
  async findOne(id: number) {
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) throw new NotFoundException(`Usuario #${id} no encontrado`);
    return user;
  }
  async findByRutWithPassword(rut: string) {
    return await this.usersRepository.findOne({
      where: { rut, isActive: true },
      select: ['id', 'name', 'rut', 'email', 'telefono', 'password', 'rol'],
    });
  }
  async findByEmailWithPassword(email: string) {
    return await this.usersRepository.findOne({
      where: { email, isActive: true },
      select: ['id', 'name', 'rut', 'email', 'telefono', 'password', 'rol'],
    });
  }
  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.findOne({
      where: { id, isActive: true },
      select: ['id', 'name', 'rut', 'password', 'rol']
    });
    if (!user) {
      throw new NotFoundException(`Usuario #${id} no encontrado`);
    }
    if (updateUserDto.newPassword) {
      if (!updateUserDto.currentPassword) {
        throw new BadRequestException('Para cambiar la contraseña, debes ingresar la contraseña actual.');
      }
      const isMatch = await bcryptjs.compare(updateUserDto.currentPassword, user.password);
      if (!isMatch) {
        throw new UnauthorizedException('La contraseña actual es incorrecta.');
      }
      updateUserDto.password = await bcryptjs.hash(updateUserDto.newPassword, 10);
    } else {
      delete updateUserDto.password;
    }
    delete updateUserDto.currentPassword;
    delete updateUserDto.newPassword;
    this.usersRepository.merge(user, updateUserDto);
    return await this.usersRepository.save(user);
  }
  async remove(id: number) {
    const user = await this.findOne(id);
    if (user.esSuperAdmin) {
      throw new BadRequestException('No se puede eliminar al Super Admin (dueño de la tienda)');
    }
    user.isActive = false;
    user.rut = `${user.rut}_BORRADO_${Date.now()}`;
    return await this.usersRepository.save(user);
  }
  async updateProfile(userId: number, actualizarPerfilDto: any) {
    const user = await this.findOne(userId);
    if (actualizarPerfilDto.email && actualizarPerfilDto.email !== user.email) {
      const emailExists = await this.usersRepository.findOne({
        where: { email: actualizarPerfilDto.email }
      });
      if (emailExists) {
        throw new BadRequestException('El email ya está registrado');
      }
    }
    this.usersRepository.merge(user, actualizarPerfilDto);
    return await this.usersRepository.save(user);
  }
  async changePassword(userId: number, cambiarPasswordDto: any) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      select: ['id', 'name', 'rut', 'password', 'rol']
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    const isMatch = await bcryptjs.compare(cambiarPasswordDto.currentPassword, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('La contraseña actual es incorrecta');
    }
    user.password = await bcryptjs.hash(cambiarPasswordDto.newPassword, 10);
    await this.usersRepository.save(user);
    return { message: 'Contraseña actualizada exitosamente' };
  }
}
