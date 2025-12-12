import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UnauthorizedException, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiResponse } from '@nestjs/swagger';
import { VentasService } from './ventas.service';
import { CreateVentaDto } from './dto/create-venta.dto';
import { UpdateVentaDto } from './dto/update-venta.dto';
import { FiltroVentasDto } from './dto/filtro-ventas.dto';
import { AuthGuard } from '../auth/auth.guard';
import { OptionalAuthGuard } from '../auth/optional-auth.guard';
@ApiTags('Ventas (E-commerce)')
@Controller('ventas')
export class VentasController {
  constructor(private readonly ventasService: VentasService) {}
  @Post()
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: 'Crear pedido (Público - permite invitados)' })
  @ApiResponse({ status: 201, description: 'Pedido creado exitosamente' })
  create(@Body() createVentaDto: CreateVentaDto, @Request() req) {
    const userData = req.user || null;
    return this.ventasService.crearVenta(createVentaDto, userData);
  }
  @Get('buscar-por-email')
  @ApiOperation({ summary: 'Buscar pedidos por email (Público - para invitados)' })
  @ApiResponse({ status: 200, description: 'Lista de pedidos asociados al email' })
  buscarPorEmail(@Query('email') email: string) {
    if (!email) {
      throw new UnauthorizedException('Debes proporcionar un email');
    }
    return this.ventasService.findByEmail(email);
  }
  @Get('mis-pedidos')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Mis pedidos (Usuario registrado) - Con filtros opcionales' })
  getMySales(@Request() req, @Query() filtros: FiltroVentasDto) {
    return this.ventasService.findMySales(req.user.id, filtros);
  }
  @Get('pedido/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Ver detalle de mi pedido específico' })
  getMyOrder(@Param('id') id: string, @Request() req) {
    return this.ventasService.findMyOrder(+id, req.user.id);
  }
  @Patch('cancelar/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Cancelar mi pedido (solo el mismo día)' })
  cancelarPedido(@Param('id') id: string, @Request() req) {
    return this.ventasService.cancelarPedido(+id, req.user.id);
  }
  @Get('estadisticas')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Dashboard con estadísticas generales de la tienda (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Métricas: total ventas, ingresos, productos más vendidos, mejores clientes' })
  getEstadisticas(@Request() req) {
    if (req.user.rol !== 'admin') throw new UnauthorizedException('Solo Admin');
    return this.ventasService.getEstadisticas();
  }
  @Get('mensuales')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Reporte de ventas mensuales (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Ventas agrupadas por mes' })
  getVentasMensuales(@Request() req, @Query('year') year?: string) {
    if (req.user.rol !== 'admin') throw new UnauthorizedException('Solo Admin');
    return this.ventasService.getVentasMensuales(year ? parseInt(year) : new Date().getFullYear());
  }
  @Get('historial-admin')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Historial completo de pedidos con filtros - para gestión de la tienda (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Lista de todos los pedidos con filtros aplicados' })
  getHistorialAdmin(@Query() filtros: FiltroVentasDto, @Request() req) {
    if (req.user.rol !== 'admin') throw new UnauthorizedException('Solo Admin');
    return this.ventasService.findAllAdmin(filtros);
  }
  @Get('cliente/:clienteId')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Ver historial de compras de un cliente específico (Solo Admin)' })
  getClienteHistorial(@Param('clienteId') clienteId: string, @Request() req, @Query() filtros: FiltroVentasDto) {
    if (req.user.rol !== 'admin') throw new UnauthorizedException('Solo Admin');
    return this.ventasService.findClienteHistorial(+clienteId, filtros);
  }
  @Patch(':id/estado')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Cambiar estado del pedido (Solo Admin)' })
  cambiarEstado(
    @Param('id') id: string,
    @Body('estado') estado: string,
    @Request() req
  ) {
    if (req.user.rol !== 'admin') throw new UnauthorizedException('Solo Admin');
    return this.ventasService.cambiarEstado(+id, estado);
  }
  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Editar pedido (Solo Admin)' })
  update(@Param('id') id: string, @Body() updateVentaDto: UpdateVentaDto, @Request() req) {
    if (req.user.rol !== 'admin') throw new UnauthorizedException('Solo Admin');
    return this.ventasService.update(+id, updateVentaDto);
  }
  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Cancelar pedido (Solo Admin)' })
  delete(@Param('id') id: string, @Request() req) {
    if (req.user.rol !== 'admin') throw new UnauthorizedException('Solo Admin');
    return this.ventasService.remove(+id);
  }
}
