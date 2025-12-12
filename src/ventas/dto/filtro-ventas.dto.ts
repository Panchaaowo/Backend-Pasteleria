import { IsOptional, IsString, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class FiltroVentasDto {
  @ApiProperty({ required: false, description: 'Filtrar por ID de usuario' })
  @IsOptional()
  @IsInt()
  usuarioId?: number;
  @ApiProperty({ required: false, description: 'Filtrar por fecha específica (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  fecha?: string; 
  @ApiProperty({ required: false, description: 'Fecha de inicio del rango (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  startDate?: string;
  @ApiProperty({ required: false, description: 'Fecha de fin del rango (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  endDate?: string;
  @ApiProperty({ 
    required: false, 
    description: 'Filtrar por estado del pedido',
    enum: ['PENDIENTE', 'CONFIRMADO', 'EN_PREPARACION', 'LISTO', 'ENTREGADO', 'RETIRADO', 'CANCELADO']
  })
  @IsOptional()
  @IsString()
  estado?: string;
}
