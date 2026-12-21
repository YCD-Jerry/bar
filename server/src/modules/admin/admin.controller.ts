import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { Roles } from '../../common/auth.decorators';
import { AfterSaleStatus, OrganizerStatus, UserRole } from '../../common/enums';
import { AfterSale, Order, Organizer, User } from '../../entities';
import { BarsService } from '../bars/bars.service';
import { CreateBarDto } from '../bars/bars.dto';
import { OrdersService } from '../orders/orders.service';

class ReviewOrganizerDto {
  @IsBoolean() approve!: boolean;
}
class ResolveAfterSaleDto {
  @IsIn([AfterSaleStatus.RESOLVED, AfterSaleStatus.REJECTED]) status!: AfterSaleStatus;
  @IsString() resolution!: string;
  /** 是否给用户全额退款 */
  @IsOptional() @IsBoolean() refund?: boolean;
}

/** 平台运营后台接口（后续可配一个 Web 管理后台） */
@ApiTags('运营后台')
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly bars: BarsService,
    private readonly orders: OrdersService,
    @InjectRepository(Organizer) private readonly organizers: Repository<Organizer>,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(AfterSale) private readonly afterSales: Repository<AfterSale>,
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
  ) {}

  @Post('bars')
  createBar(@Body() dto: CreateBarDto) {
    return this.bars.create(dto);
  }

  @Patch('bars/:id')
  updateBar(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateBarDto) {
    return this.bars.update(id, dto);
  }

  @Get('organizers')
  listOrganizers(@Query('status') status?: OrganizerStatus) {
    return this.organizers.find({ where: status ? { status } : {}, relations: { user: true, bar: true }, order: { id: 'DESC' } });
  }

  @Patch('organizers/:id')
  async review(@Param('id', ParseIntPipe) id: number, @Body() dto: ReviewOrganizerDto) {
    const org = await this.organizers.findOneByOrFail({ id });
    org.status = dto.approve ? OrganizerStatus.APPROVED : OrganizerStatus.REJECTED;
    await this.organizers.save(org);
    await this.users.update(org.userId, { role: dto.approve ? UserRole.ORGANIZER : UserRole.USER });
    return org;
  }

  @Get('after-sales')
  listAfterSales(@Query('status') status?: AfterSaleStatus) {
    return this.afterSales.find({ where: status ? { status } : {}, order: { id: 'DESC' } });
  }

  @Patch('after-sales/:id')
  async resolve(@Param('id', ParseIntPipe) id: number, @Body() dto: ResolveAfterSaleDto) {
    const t = await this.afterSales.findOneByOrFail({ id });
    if (dto.refund) {
      const order = await this.orderRepo.findOneByOrFail({ id: t.orderId });
      await this.orders.refundOne(order, `售后退款：${dto.resolution}`, false);
    }
    t.status = dto.status;
    t.resolution = dto.resolution;
    return this.afterSales.save(t);
  }
}
