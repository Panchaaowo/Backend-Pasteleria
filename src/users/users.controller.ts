import { 
  Controller, Get, Post, Body, Patch, Param, Delete, 
  UseGuards, Request, UnauthorizedException 
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/uptate-user.dto';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { AuthGuard } from '../auth/auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiResponse } from '@nestjs/swagger';
@ApiTags('Usuarios')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
  @Post('register')
  @ApiOperation({ summary: 'Registro público de cliente' })
  @ApiResponse({ status: 201, description: 'Cliente registrado exitosamente. Si usó email en compras anteriores como invitado, se vincularán automáticamente.' })
  @ApiResponse({ status: 400, description: 'Error: RUT o Email ya registrado.' })
  registerCliente(@Body() createUserDto: CreateUserDto) {
    createUserDto.rol = 'cliente' as any;
    return this.usersService.create(createUserDto);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get('perfil')
  @ApiOperation({ summary: 'Ver mi perfil (Cliente autenticado)' })
  @ApiResponse({ status: 200, description: 'Perfil del usuario.' })
  getProfile(@Request() req) {
    return this.usersService.findOne(req.user.id);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Patch('perfil')
  @ApiOperation({ summary: 'Actualizar mi perfil - nombre, email, teléfono (Cliente)' })
  @ApiResponse({ status: 200, description: 'Perfil actualizado exitosamente.' })
  updateProfile(@Body() actualizarPerfilDto: ActualizarPerfilDto, @Request() req) {
    return this.usersService.updateProfile(req.user.id, actualizarPerfilDto);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Patch('cambiar-password')
  @ApiOperation({ summary: 'Cambiar mi contraseña (Cliente)' })
  @ApiResponse({ status: 200, description: 'Contraseña actualizada exitosamente.' })
  @ApiResponse({ status: 401, description: 'Contraseña actual incorrecta.' })
  changePassword(@Body() cambiarPasswordDto: CambiarPasswordDto, @Request() req) {
    return this.usersService.changePassword(req.user.id, cambiarPasswordDto);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post('admin')
  @ApiOperation({ summary: 'Crear nuevo administrador para gestión de la tienda (Solo Admin)' })
  @ApiResponse({ status: 201, description: 'Administrador creado exitosamente.' })
  @ApiResponse({ status: 403, description: 'Acceso denegado: Solo Admin puede crear otros admins.' })
  createAdmin(@Body() createUserDto: CreateUserDto, @Request() req) {
    if (req.user.rol !== 'admin') {
      throw new UnauthorizedException('Solo el Administrador puede crear otros administradores');
    }
    createUserDto.rol = 'admin' as any;
    return this.usersService.create(createUserDto);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get()
  @ApiOperation({ summary: 'Ver todos los usuarios registrados - clientes y admins (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios.' })
  findAll(@Request() req) {
    if (req.user.rol !== 'admin') {
      throw new UnauthorizedException('Acceso denegado');
    }
    return this.usersService.findAll();
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get(':id')
  @ApiOperation({ summary: 'Ver detalle de un usuario específico (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Detalle del usuario.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  findOne(@Param('id') id: string, @Request() req) {
    if (req.user.rol !== 'admin') {
      throw new UnauthorizedException('Acceso denegado');
    }
    return this.usersService.findOne(+id);
  }
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Desactivar usuario (Solo Admin). NOTA: No se puede eliminar al Super Admin' })
  @ApiResponse({ status: 200, description: 'Usuario desactivado correctamente.' })
  @ApiResponse({ status: 400, description: 'No se puede eliminar al Super Admin.' })
  remove(@Param('id') id: string, @Request() req) {
    if (req.user.rol !== 'admin') {
      throw new UnauthorizedException('Solo el Administrador puede desactivar usuarios');
    }
    return this.usersService.remove(+id);
  }
}
