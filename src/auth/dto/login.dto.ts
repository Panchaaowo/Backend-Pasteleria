import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class LoginDto {
  @ApiProperty({ 
    example: 'cliente@gmail.com', 
    description: 'Email (clientes) o RUT (administradores)' 
  })
  @IsString()
  identifier: string; 
  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  password: string;
}
