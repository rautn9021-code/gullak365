export const up = (knex) => knex.schema.createTable('entries', (t) => {
  t.integer('user_id').unsigned().notNullable().references('users.id').onDelete('CASCADE');
  t.date('entry_date').notNullable();
  t.decimal('amount', 10, 2).notNullable();
  t.string('note', 120);
  t.timestamp('logged_at').notNullable().defaultTo(knex.fn.now());
  t.primary(['user_id', 'entry_date']);
});
export const down = (knex) => knex.schema.dropTable('entries');
