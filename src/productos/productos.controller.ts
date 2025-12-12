import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UnauthorizedException, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiResponse } from '@nestjs/swagger';
import { ProductosService } from './productos.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { AuthGuard } from '../auth/auth.guard';
@ApiTags('Productos (Inventario)')
@Controller('productos')
export class ProductosController {
  constructor(private readonly productosService: ProductosService) {}
  @Get()
  @ApiOperation({ summary: 'Listar productos con búsqueda y filtros' })
  @ApiResponse({ status: 200, description: 'Devuelve la lista de productos filtrados.' })
  findAll(
    @Query('busqueda') busqueda?: string,
    @Query('categoriaId') categoriaId?: string,
    @Query('precioMin') precioMin?: string,
    @Query('precioMax') precioMax?: string,
    @Query('orden') orden?: 'precio_asc' | 'precio_desc' | 'nombre_asc' | 'nombre_desc',
    @Query('pagina') pagina?: string,
    @Query('limite') limite?: string,
  ) {
    return this.productosService.findAll({
      busqueda,
      categoriaId: categoriaId ? +categoriaId : undefined,
      precioMin: precioMin ? +precioMin : undefined,
      precioMax: precioMax ? +precioMax : undefined,
      orden,
      pagina: pagina ? +pagina : 1,
      limite: limite ? +limite : 20,
    });
  }
  @Get(':id')
  @ApiOperation({ summary: 'Ver detalle de producto con reseñas' })
  @ApiResponse({ status: 200, description: 'Devuelve el producto con sus reseñas.' })
  @ApiResponse({ status: 404, description: 'Error: Producto no encontrado.' })  
  findOne(@Param('id') id: string) {
    return this.productosService.findOne(+id);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post()
  @ApiOperation({ summary: 'Crear nuevo producto (Solo Admin)' })
  @ApiResponse({ status: 201, description: 'Producto creado exitosamente.' }) 
  @ApiResponse({ status: 403, description: 'Prohibido: Solo el Administrador puede crear.' }) 
  create(@Body() createProductoDto: CreateProductoDto, @Request() req) {
    if (req.user.rol !== 'admin') {
      throw new UnauthorizedException('Solo el Administrador puede crear productos');
    }
    return this.productosService.create(createProductoDto);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Patch(':id')
  @ApiOperation({ summary: 'Editar precio/stock (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Producto actualizado.' }) 
  @ApiResponse({ status: 403, description: 'Prohibido: Solo el Administrador puede editar.' }) 
  @ApiResponse({ status: 404, description: 'Error: Producto no encontrado.' }) 
  update(@Param('id') id: string, @Body() updateProductoDto: UpdateProductoDto, @Request() req) {
    if (req.user.rol !== 'admin') {
      throw new UnauthorizedException('Solo el Administrador puede editar productos');
    }
    return this.productosService.update(+id, updateProductoDto);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un producto (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Producto eliminado.' }) 
  @ApiResponse({ status: 403, description: 'Prohibido: Solo el Administrador puede borrar.' }) 
  remove(@Param('id') id: string, @Request() req) {
    if (req.user.rol !== 'admin') {
      throw new UnauthorizedException('Solo el Administrador puede borrar productos');
    }
    return this.productosService.remove(+id);
  }
}
