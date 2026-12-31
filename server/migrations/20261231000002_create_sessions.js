export const up = (knex) => knex.schema.createTable('sessions', (t) => {
  t.specificType('token_hash', 'char(64)').primary();
  t.integer('user_id').unsigned().notNullable().references('users.id').onDelete('CASCADE');
  t.timestamp('created_at').defaultTo(knex.fn.now());
});
export const down = (knex) => knex.schema.dropTable('sessions');
