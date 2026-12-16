import { DataTypes } from 'sequelize';

const gender = { type: DataTypes.STRING(6), allowNull: true };

export async function up({ context: q }) {
  await q.addColumn('users', 'gender', gender);
  await q.addColumn('groups', 'gender', gender);
}

export async function down({ context: q }) {
  await q.removeColumn('users', 'gender');
  await q.removeColumn('groups', 'gender');
}
