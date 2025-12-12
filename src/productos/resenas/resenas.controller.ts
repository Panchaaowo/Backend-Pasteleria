import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ResenasService } from './resenas.service';
import { CreateResenaDto } from './dto/create-resena.dto';
import { AuthGuard } from '../../auth/auth.guard';
@ApiTags('Reseñas')
@Controller('resenas')
export class ResenasController {
  constructor(private readonly resenasService: ResenasService) {}
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post()
  @ApiOperation({ summary: 'Crear reseña de producto (requiere autenticación)' })
  create(@Body() dto: CreateResenaDto, @Request() req) {
    return this.resenasService.create(dto, req.user.id);
  }
  @Get('producto/:id')
  @ApiOperation({ summary: 'Ver reseñas de un producto' })
  findByProducto(@Param('id') id: string) {
    return this.resenasService.findByProducto(+id);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar reseña (admin o autor)' })
  remove(@Param('id') id: string) {
    return this.resenasService.remove(+id);
  }
}
