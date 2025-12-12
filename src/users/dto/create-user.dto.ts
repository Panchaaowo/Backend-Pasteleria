import { IsString, MinLength, IsEnum, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../common/enums/roles.enum';
export class CreateUserDto {
  @ApiProperty({ example: 'Juan Pérez', description: 'Nombre completo del usuario' })
  @IsString()
  name: string;
  @ApiProperty({ example: '12345678-9', description: 'RUT del usuario (opcional para clientes)', required: false })
  @IsOptional()
  @IsString()
  rut?: string;
  @ApiProperty({ example: 'juan@example.com', description: 'Email del usuario (requerido)' })
  @IsEmail()
  email: string;
  @ApiProperty({ example: '+56912345678', description: 'Teléfono del usuario', required: false })
  @IsOptional()
  @IsString()
  telefono?: string;
  @ApiProperty({ example: '123456', description: 'Contraseña de acceso' })
  @IsString()
  @MinLength(6)
  password: string;
  @ApiProperty({ 
    example: UserRole.CLIENTE, 
    enum: UserRole, 
    description: 'Rol en el sistema (admin o cliente)',
    required: false
  })
  @IsOptional()
  @IsEnum(UserRole)
  rol?: UserRole;
}
