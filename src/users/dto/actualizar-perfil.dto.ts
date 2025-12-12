import { IsString, IsEmail, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class ActualizarPerfilDto {
  @ApiProperty({ example: 'Juan Pérez', description: 'Nombre completo', required: false })
  @IsOptional()
  @IsString()
  name?: string;
  @ApiProperty({ example: 'juan@example.com', description: 'Email', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;
  @ApiProperty({ example: '+56912345678', description: 'Teléfono', required: false })
  @IsOptional()
  @IsString()
  telefono?: string;
}
