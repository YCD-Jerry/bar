import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, JwtUser } from '../../common/auth.decorators';
import { Organizer, User } from '../../entities';

class UpdateProfileDto {
  @IsOptional() @IsString() nickname?: string;
  @IsOptional() @IsString() avatar?: string;
  @IsOptional() @IsInt() @Min(0) @Max(2) gender?: number;
}

@ApiTags('用户')
@Controller('users')
export class UsersController {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Organizer) private readonly organizers: Repository<Organizer>,
  ) {}

  @Get('me')
  async me(@CurrentUser() u: JwtUser) {
    const user = await this.users.findOneByOrFail({ id: u.sub });
    const organizer = await this.organizers.findOne({ where: { userId: u.sub }, relations: { bar: true } });
    return { ...user, organizer };
  }

  @Patch('me')
  async update(@CurrentUser() u: JwtUser, @Body() dto: UpdateProfileDto) {
    await this.users.update(u.sub, dto);
    return this.users.findOneByOrFail({ id: u.sub });
  }
}
