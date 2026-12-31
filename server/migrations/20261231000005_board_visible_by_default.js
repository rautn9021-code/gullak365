export async function up(knex) {
  await knex.raw('ALTER TABLE users MODIFY on_board BOOLEAN NOT NULL DEFAULT 1');
  await knex('users').update({ on_board: true });
}
export async function down(knex) {
  await knex.raw('ALTER TABLE users MODIFY on_board BOOLEAN NOT NULL DEFAULT 0');
}
