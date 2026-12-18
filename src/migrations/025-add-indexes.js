const INDEXES = [
  ['memberships_group_id_idx', 'memberships', '(group_id)'],
  ['join_requests_group_status_idx', 'join_requests', '(group_id, status)'],
  ['vacations_group_user_idx', 'vacations', '(group_id, user_id)'],
  ['duas_group_id_idx', 'duas', '(group_id)'],
  ['buddies_group_id_idx', 'buddies', '(group_id)'],
  ['penalties_user_id_idx', 'penalties', '(user_id)'],
];

export async function up({ context: queryInterface }) {
  for (const [name, table, cols] of INDEXES) {
    await queryInterface.sequelize.query(
      `CREATE INDEX IF NOT EXISTS ${name} ON ${table} ${cols}`
    );
  }
}

export async function down({ context: queryInterface }) {
  for (const [name] of INDEXES) {
    await queryInterface.sequelize.query(`DROP INDEX IF EXISTS ${name}`);
  }
}
