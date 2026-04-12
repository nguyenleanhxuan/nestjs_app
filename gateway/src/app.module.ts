import { Inject, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules-api/auth/auth.module';
import { APP_GUARD } from '@nestjs/core';

import { PrismaModule } from './modules-system/prisma/prisma.module';
import { TokenModule } from './modules-system/token/token.module';
import { ProtectGuard } from './common/guards/protect.guard';
import { FoodModule } from './modules-api/food/food.module';
import { ResponseSuccessInterceptor } from './common/interceptos/response-success.interceptor';
import { LoggingInterceptor } from './common/interceptos/logging.interceptor';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { CacheModule, CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { ELASTIC_SEARCH_URL, REDIS_URL } from './common/constant/app.constant';
import { ElasticSearchModule } from './modules-system/elastic-search/elastic-search.module';
import KeyvRedis from '@keyv/redis';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { SearchAppModule } from './modules-api/search-app/search-app.module';
import { TotpModule } from './modules-api/totp/totp.module';
import { OrderModule } from './modules-api/order/order.module';
import { RabbitMqModule } from './modules-system/rabbit-mq/rabbit-mq.module';
@Module({
  imports: [
    AuthModule,
    TokenModule,
    PrismaModule,
    FoodModule,
    CacheModule.register({
      isGlobal: true,
      stores: [new KeyvRedis(REDIS_URL)],
    }),
    ElasticSearchModule,
    SearchAppModule,
    TotpModule,
    OrderModule,
    RabbitMqModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ProtectGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseSuccessInterceptor,
    },
  ],
})
export class AppModule {
  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly elasticSearchService: ElasticsearchService,
  ) {}
  async onModuleInit() {
    try {
      this.cacheManager.get('healthcheck');
      console.log('Connected to Redis successfully');
    } catch (error) {
      console.error('Error connecting to Redis:', error);
    }
    try {
      const result = await this.elasticSearchService.ping();
      console.log('Connected to Elasticsearch successfully');
    } catch (error) {
      console.error('Error connecting to Elasticsearch:', error);
    }
  }
}
