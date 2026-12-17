import { DataTypes } from 'sequelize';

export async function up({ context: q }) {
  await q.addColumn('users', 'google_id', { type: DataTypes.STRING, unique: true });
  await q.addColumn('users', 'avatar_key', { type: DataTypes.STRING });
  await q.addColumn('groups', 'image_key', { type: DataTypes.STRING });
}

export async function down({ context: q }) {
  await q.removeColumn('groups', 'image_key');
  await q.removeColumn('users', 'avatar_key');
  await q.removeColumn('users', 'google_id');
}
