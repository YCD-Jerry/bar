import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, JwtUser, Public, Roles } from '../../common/auth.decorators';
import { UserRole } from '../../common/enums';
import { ApplyOrganizerDto, CreatePartyDto, ListPartiesDto } from './parties.dto';
import { PartiesService } from './parties.service';

@ApiTags('C端 · 局')
@Controller('parties')
export class PartiesController {
  constructor(private readonly parties: PartiesService) {}

  @Public()
  @Get()
  list(@Query() q: ListPartiesDto) {
    return this.parties.list(q);
  }

  @Public()
  @Get(':id')
  detail(@Param('id', ParseIntPipe) id: number) {
    return this.parties.detail(id);
  }
}

@ApiTags('B端 · 组局人')
@Controller('organizer')
export class OrganizerController {
  constructor(private readonly parties: PartiesService) {}

  /** 任何登录用户都可申请成为组局人 */
  @Post('apply')
  apply(@CurrentUser() u: JwtUser, @Body() dto: ApplyOrganizerDto) {
    return this.parties.apply(u.sub, dto);
  }

  @Roles(UserRole.ORGANIZER)
  @Get('pricing')
  pricing() {
    return this.parties.pricing();
  }

  @Roles(UserRole.ORGANIZER)
  @Get('parties')
  mine(@CurrentUser() u: JwtUser) {
    return this.parties.mine(u.sub);
  }

  @Roles(UserRole.ORGANIZER)
  @Post('parties')
  create(@CurrentUser() u: JwtUser, @Body() dto: CreatePartyDto) {
    return this.parties.create(u.sub, dto);
  }

  @Roles(UserRole.ORGANIZER)
  @Get('parties/:id')
  detail(@CurrentUser() u: JwtUser, @Param('id', ParseIntPipe) id: number) {
    return this.parties.organizerDetail(u.sub, id);
  }

  @Roles(UserRole.ORGANIZER)
  @Post('parties/:id/confirm')
  confirm(@CurrentUser() u: JwtUser, @Param('id', ParseIntPipe) id: number) {
    return this.parties.confirm(u.sub, id);
  }

  @Roles(UserRole.ORGANIZER)
  @Post('parties/:id/cancel')
  cancel(@CurrentUser() u: JwtUser, @Param('id', ParseIntPipe) id: number) {
    return this.parties.cancelByOrganizer(u.sub, id);
  }

  @Roles(UserRole.ORGANIZER)
  @Get('earnings')
  earnings(@CurrentUser() u: JwtUser) {
    return this.parties.earnings(u.sub);
  }
}
