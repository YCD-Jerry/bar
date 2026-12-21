import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/auth.decorators';
import { BarsService } from './bars.service';
import { MapQueryDto } from './bars.dto';

@ApiTags('酒吧 / 酒鬼地图')
@Public()
@Controller('bars')
export class BarsController {
  constructor(private readonly bars: BarsService) {}

  @Get()
  list(@Query('district') district?: string) {
    return this.bars.list(district);
  }

  @Get('map')
  map(@Query() q: MapQueryDto) {
    return this.bars.map(q);
  }

  @Get(':id')
  detail(@Param('id', ParseIntPipe) id: number) {
    return this.bars.detail(id);
  }
}
