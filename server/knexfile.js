import 'dotenv/config';

const { DB_HOST = '127.0.0.1', DB_PORT = '3306', DB_USER = 'root', DB_PASSWORD = '', DB_NAME = 'gullak365' } = process.env;

export default {
  client: 'mysql2',
  connection: { host: DB_HOST, port: Number(DB_PORT), user: DB_USER, password: DB_PASSWORD, database: DB_NAME, dateStrings: true, decimalNumbers: true },
  migrations: { directory: './migrations' },
};
