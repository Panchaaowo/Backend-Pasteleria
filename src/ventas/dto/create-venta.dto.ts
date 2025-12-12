import { IsArray, IsEmail, IsEnum, IsInt, IsOptional, IsPositive, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MedioPago, TipoEntrega } from '../enum/medio-pago.enum';
class DetalleVentaItemDto {
  @ApiProperty({ example: 1, description: 'ID del producto a comprar' })
  @IsInt()
  @IsPositive()
  productoId: number;
  @ApiProperty({ example: 2, description: 'Cantidad a comprar' })
  @IsInt()
  @Min(1)
  cantidad: number;
}
export class CreateVentaDto {
  @ApiProperty({ 
    type: [DetalleVentaItemDto], 
    description: 'Lista de productos en el pedido' 
  })
  @IsArray()
  @ValidateNested({ each: true }) 
  @Type(() => DetalleVentaItemDto)
  items: DetalleVentaItemDto[];
  @ApiProperty({ 
    enum: MedioPago, 
    example: MedioPago.CREDITO, 
    description: 'Método de pago' 
  })
  @IsEnum(MedioPago)
  medioPago: MedioPago;
  @ApiProperty({ 
    example: 'Juan Pérez', 
    description: 'Nombre del cliente (requerido para invitados)',
    required: false
  })
  @IsOptional()
  @IsString()
  clienteNombre?: string;
  @ApiProperty({ 
    example: 'juan@example.com', 
    description: 'Email del cliente (requerido para invitados)',
    required: false
  })
  @IsOptional()
  @IsEmail()
  clienteEmail?: string;
  @ApiProperty({ 
    example: '12345678-9', 
    description: 'RUT del cliente (opcional, solo para chilenos)',
    required: false
  })
  @IsOptional()
  @IsString()
  clienteRut?: string;
  @ApiProperty({ 
    example: '+56912345678', 
    description: 'Teléfono del cliente',
    required: false
  })
  @IsOptional()
  @IsString()
  clienteTelefono?: string;
  @ApiProperty({ 
    example: 'Av. Libertador 123, Santiago', 
    description: 'Dirección de despacho',
    required: false
  })
  @IsOptional()
  @IsString()
  direccionDespacho?: string;
  @ApiProperty({ 
    enum: TipoEntrega, 
    example: TipoEntrega.ENVIO, 
    description: 'Tipo de entrega: ENVIO o RETIRO en local',
    default: TipoEntrega.ENVIO
  })
  @IsOptional()
  @IsEnum(TipoEntrega)
  tipoEntrega?: TipoEntrega;
  @ApiProperty({ 
    example: 'Por favor tocar el timbre dos veces', 
    description: 'Notas o instrucciones especiales para la entrega',
    required: false
  })
  @IsOptional()
  @IsString()
  notasCliente?: string;
}
