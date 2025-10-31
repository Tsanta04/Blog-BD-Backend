import { Controller, Get, Param, Query, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guard/jwt.guard';
import { UserService } from './user.service';
import { SearchUserDto } from './dto/search-user.dto';

@Controller('')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // GET /api/user/:id
  @UseGuards(JwtAuthGuard)
  @Get('user/:id')
  async getOne(@Param('id') id: string, @Req() req) {
    const likerId = req.userId; // injecté par le guard
    return this.userService.getOne(id, likerId);
  }

  // GET /api/users/search?q=...
  @UseGuards(JwtAuthGuard)
  @Get('users/search')
  async search(@Query() query: SearchUserDto) {
    // query.q est validé automatiquement par le DTO
    return this.userService.search(query.q || '');
  }

  // GET /api/users
  @UseGuards(JwtAuthGuard)
  @Get('users')
  async getAll() {
    return this.userService.getAll();
  }
}
