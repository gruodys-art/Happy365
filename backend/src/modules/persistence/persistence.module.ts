import { Global, Module } from "@nestjs/common";
import { createSqlDatabase } from "./database.factory";
import { SQL_DATABASE, SqlDatabase } from "./sql-database";

@Global()
@Module({
  providers: [
    {
      provide: SQL_DATABASE,
      useFactory: async (): Promise<SqlDatabase> => createSqlDatabase(),
    },
  ],
  exports: [SQL_DATABASE],
})
export class PersistenceModule {}
