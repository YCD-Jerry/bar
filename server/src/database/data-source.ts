import { DataSource, DataSourceOptions } from 'typeorm';

const SET_TZ = "SET time_zone = '+08:00'";

/**
 * 建立数据库连接，并把每条 MySQL 会话的时区固定为东八区。
 * createdAt 由数据库的 CURRENT_TIMESTAMP 生成；如果数据库服务器是 UTC（docker / 海外镜像常见），
 * 不固定时区的话时间会差 8 小时，按天统计也会错。
 */
export async function createDataSource(options?: DataSourceOptions): Promise<DataSource> {
  const ds = await new DataSource(options!).initialize();
  if (ds.options.type === 'mysql') {
    // 之后新建的连接
    (ds.driver as any).pool.on('connection', (conn: { query(sql: string): void }) => conn.query(SET_TZ));
    // 初始化时已经建立的那一条连接（initialize 是串行的，此时池里只有它）
    await ds.query(SET_TZ);
  }
  return ds;
}
