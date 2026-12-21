import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { ArrayMaxSize, IsArray, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, JwtUser } from '../../common/auth.decorators';
import { AfterSale } from '../../entities';
import { OrdersService } from '../orders/orders.service';

class CreateAfterSaleDto {
  @IsString() orderNo!: string;
  @IsIn(['no_seat', 'not_as_described', 'overcharge', 'other']) category!: string;
  @IsString() @MaxLength(1000) content!: string;
  @IsOptional() @IsArray() @ArrayMaxSize(9) images?: string[];
}

/** 售后保障：平台相对于「局头/枪手」的核心差异之一 */
@ApiTags('售后')
@Controller('after-sales')
export class AfterSalesController {
  constructor(
    @InjectRepository(AfterSale) private readonly repo: Repository<AfterSale>,
    private readonly orders: OrdersService,
  ) {}

  @Post()
  async create(@CurrentUser() u: JwtUser, @Body() dto: CreateAfterSaleDto) {
    const order = await this.orders.detail(u.sub, dto.orderNo);
    return this.repo.save({ orderId: order.id, userId: u.sub, category: dto.category, content: dto.content, images: dto.images ?? null });
  }

  @Get()
  mine(@CurrentUser() u: JwtUser) {
    return this.repo.find({ where: { userId: u.sub }, order: { id: 'DESC' } });
  }
}
