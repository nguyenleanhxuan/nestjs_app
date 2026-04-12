import { Injectable, OnModuleInit } from '@nestjs/common';
import { InitializeOnPreviewAllowlist } from '@nestjs/core';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';

@Injectable()
export class SearchAppService implements OnModuleInit {
  constructor(
    private prisma: PrismaService,
    private readonly elasticsearchService: ElasticsearchService,
  ) {}
  async onModuleInit() {
    this.initFood();
    this.initUser();
  }

  async searchApp(text: string) {
    console.log(`This action returns all search app with text: ${text}`);
    const result = await this.elasticsearchService.search({
      index: ['food', 'user'],
      query: {
        multi_match: {
          query: text,
          fields: ['food_name', 'description', 'full_name', 'email'],
          operator: 'or',
          fuzziness: 'AUTO', // hỗ trợ tìm kiếm gần đúng
          minimum_should_match: '60%', // yêu cầu ít nhất 60% từ khóa phải khớp
        },
      },
    });
    return result;
  }

  async initFood() {
    // await this.elasticsearchService.indices.create({
    //   index: 'food',
    // });
    const food = await this.prisma.food.findMany();
    for (const foodItem of food) {
      await this.elasticsearchService.index({
        index: 'food',
        id: foodItem.food_id.toString(),
        document: foodItem,
      });
    }
  }

  async initUser() {
    const user = await this.prisma.users.findMany();
    for (const userItem of user) {
      await this.elasticsearchService.index({
        index: 'user',
        id: userItem.user_id.toString(),
        document: userItem,
      });
    }
  }
}
