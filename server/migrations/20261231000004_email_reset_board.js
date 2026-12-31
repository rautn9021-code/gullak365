export async function up(knex) {
  await knex.schema.alterTable('users', (t) => {
    t.string('email', 190);
    t.boolean('on_board').notNullable().defaultTo(false);
  });
  await knex.schema.createTable('password_resets', (t) => {
    t.specificType('token_hash', 'char(64)').primary();
    t.integer('user_id').unsigned().notNullable().references('users.id').onDelete('CASCADE');
    t.bigInteger('expires_at').notNullable();
  });
}
export async function down(knex) {
  await knex.schema.dropTable('password_resets');
  await knex.schema.alterTable('users', (t) => { t.dropColumn('email'); t.dropColumn('on_board'); });
}
