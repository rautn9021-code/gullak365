export const up = (knex) => knex.schema.createTable('users', (t) => {
  t.increments('id');
  t.string('username', 24).notNullable().unique();
  t.string('password_hash').notNullable();
  t.enum('mode', ['starter', 'steady', 'ladder', 'custom']).notNullable();
  t.date('start_date').notNullable();
  t.timestamp('created_at').defaultTo(knex.fn.now());
});
export const down = (knex) => knex.schema.dropTable('users');
