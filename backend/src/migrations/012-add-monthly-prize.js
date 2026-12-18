import { DataTypes } from 'sequelize';

export async function up({ context: q }) {
  await q.addColumn('groups', 'monthly_prize', { type: DataTypes.STRING(200) });
}

export async function down({ context: q }) {
  await q.removeColumn('groups', 'monthly_prize');
}
