import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotesModule } from './notes/notes.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'notes.db',
      autoLoadEntities: true,
      synchronize: true,
    }),
    NotesModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}