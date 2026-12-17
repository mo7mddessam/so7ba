import { DataTypes } from 'sequelize';

export async function up({ context: q }) {
  await q.addColumn('penalties', 'excuse', { type: DataTypes.STRING(300) });
}

export async function down({ context: q }) {
  await q.removeColumn('penalties', 'excuse');
}
