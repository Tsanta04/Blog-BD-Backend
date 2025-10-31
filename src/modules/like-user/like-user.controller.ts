import { Controller, Post, Param, UseGuards, Req } from '@nestjs/common';
import { LikeService } from './like-user.service';
import { JwtAuthGuard } from '@/common/guard/jwt.guard';

@Controller('')
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  // POST /api/like_user/:toLikeId
  @UseGuards(JwtAuthGuard)
  @Post('like_user/:toLikeId')
  async toggleLike(@Param('toLikeId') toLikeId: string, @Req() req) {
    const userId = req.userId; // injecté par le guard
    return this.likeService.toggleLike(userId, toLikeId);
  }

  // POST /api/follow/:toFollowId
  @UseGuards(JwtAuthGuard)
  @Post('follow/:toFollowId')
  async toggleFollow(@Param('toFollowId') toFollowId: string, @Req() req) {
    const userId = req.userId; // injecté par le guard
    return this.likeService.toggleFollow(userId, toFollowId);
  }
}
