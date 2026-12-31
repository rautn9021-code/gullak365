import knex from 'knex';
// @ts-expect-error plain JS file shared with the Knex CLI
import knexConfig from '../knexfile.js';

export const db = knex.default ? knex.default(knexConfig) : (knex as unknown as typeof knex.default)(knexConfig);
