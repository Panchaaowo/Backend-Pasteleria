import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class CambiarPasswordDto {
  @ApiProperty({ example: 'password123', description: 'Contraseña actual' })
  @IsString()
  currentPassword: string;
  @ApiProperty({ example: 'newpassword123', description: 'Nueva contraseña (mínimo 6 caracteres)' })
  @IsString()
  @MinLength(6)
  newPassword: string;
}
