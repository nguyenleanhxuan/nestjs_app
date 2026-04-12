import { Global, Module } from '@nestjs/common';
import { ElasticsearchModule } from '@nestjs/elasticsearch';

import {
  ELASTIC_SEARCH_URL,
  ELASTIC_SEARCH_USERNAME,
  ELASTIC_SEARCH_PASSWORD,
} from 'src/common/constant/app.constant';

@Global()
@Module({
  imports: [
    ElasticsearchModule.register({
      node: process.env.ELASTIC_SEARCH_URL,
      auth: {
        username: process.env.ELASTIC_SEARCH_USERNAME as string,
        password: process.env.ELASTIC_SEARCH_PASSWORD as string,
      },
      tls: {
        rejectUnauthorized: false,
      },
    }),
  ],
  exports: [ElasticsearchModule],
})
export class ElasticSearchModule {}
