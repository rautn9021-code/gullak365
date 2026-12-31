export async function up(knex) {
  await knex.schema.renameTable('entries', 'daily_logs');
  await knex.raw('ALTER TABLE daily_logs CHANGE entry_date log_date DATE NOT NULL, ADD is_sealed BOOLEAN NOT NULL DEFAULT 1, ADD physical_confirmed BOOLEAN NOT NULL DEFAULT 0');
  await knex.raw("ALTER TABLE users ADD reminders_on BOOLEAN NOT NULL DEFAULT 0, ADD reminder_time CHAR(5) NOT NULL DEFAULT '09:00', ADD sent_morning DATE NULL, ADD sent_evening DATE NULL, ADD sent_final DATE NULL");
  const user = (t) => t.integer('user_id').unsigned().notNullable().references('users.id').onDelete('CASCADE');
  await knex.schema.createTable('circles', (t) => {
    t.increments('id'); t.string('name', 40).notNullable(); t.specificType('invite_code', 'varchar(16) collate utf8mb4_bin').notNullable().unique();
  });
  await knex.schema.createTable('circle_members', (t) => {
    t.integer('circle_id').unsigned().notNullable().references('circles.id').onDelete('CASCADE'); user(t); t.primary(['circle_id', 'user_id']);
  });
  await knex.schema.createTable('push_subscriptions', (t) => {
    t.specificType('endpoint_hash', 'char(64)').primary(); user(t); t.text('endpoint').notNullable(); t.string('p256dh').notNullable(); t.string('auth').notNullable();
  });
}
export async function down(knex) {
  for (const t of ['push_subscriptions', 'circle_members', 'circles']) await knex.schema.dropTable(t);
  await knex.raw('ALTER TABLE users DROP reminders_on, DROP reminder_time, DROP sent_morning, DROP sent_evening, DROP sent_final');
  await knex.raw('ALTER TABLE daily_logs CHANGE log_date entry_date DATE NOT NULL, DROP is_sealed, DROP physical_confirmed');
  await knex.schema.renameTable('daily_logs', 'entries');
}
