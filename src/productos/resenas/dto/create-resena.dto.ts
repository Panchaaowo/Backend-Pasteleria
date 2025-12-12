import { IsInt, IsString, Max, Min, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class CreateResenaDto {
  @ApiProperty({ example: 5, description: 'Calificación de 1 a 5 estrellas' })
  @IsInt()
  @Min(1)
  @Max(5)
  calificacion: number;
  @ApiProperty({ example: 'Excelente producto, muy recomendado' })
  @IsString()
  @MinLength(10)
  comentario: string;
  @ApiProperty({ example: 1 })
  @IsInt()
  productoId: number;
}
