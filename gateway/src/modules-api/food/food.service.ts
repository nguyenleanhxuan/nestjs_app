import { Inject, Injectable } from '@nestjs/common';
import { CreateFoodDto } from './dto/create-food.dto';
import { UpdateFoodDto } from './dto/update-food.dto';
import { buildQueryPrisma } from 'src/common/helpers/build-query-prisma.helper';

import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

@Injectable()
export class FoodService {
  constructor(
    private prisma: PrismaService,
    // @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}
  create(createFoodDto: CreateFoodDto) {
    return 'This action adds a new food';
  }

  async findAll(req) {
    const { index, page, pageSize, where } = buildQueryPrisma(req);

    const resultPrismaPromise = this.prisma.food.findMany({
      where: where,
      skip: index, // skip tương đương với OFFSET
      take: pageSize, // take tương đương với LIMIT
    });

    const totalItemPromise = this.prisma.food.count({
      // ở findMany mà where cái gì thì đưa vào count giống như vậy
      where: where,
    });

    const [resultPrisma, totalItem] = await Promise.all([
      resultPrismaPromise,
      totalItemPromise,
    ]);

    const totalPage = Math.ceil(totalItem / pageSize);

    const result = {
      totalItem: totalItem,
      totalPage: totalPage,
      page: page,
      pageSize: pageSize,
      items: resultPrisma,
    };
    // await this.cacheManager.set('food', result);

    return result;
  }

  findOne(id: number) {
    return `This action returns a #${id} food`;
  }

  update(id: number, updateFoodDto: UpdateFoodDto) {
    return `This action updates a #${id} food`;
  }

  remove(id: number) {
    return `This action removes a #${id} food`;
  }
}
