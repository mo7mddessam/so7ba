import { DataTypes } from 'sequelize';

export async function up({ context: q }) {
  await q.addColumn('users', 'email_verified_at', { type: DataTypes.DATE });
  await q.addColumn('users', 'verify_code_hash', { type: DataTypes.STRING });
  await q.addColumn('users', 'verify_expires_at', { type: DataTypes.DATE });
  await q.addColumn('users', 'verify_attempts', {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  });

  await q.sequelize.query('UPDATE users SET email_verified_at = now()');
}

export async function down({ context: q }) {
  await q.removeColumn('users', 'verify_attempts');
  await q.removeColumn('users', 'verify_expires_at');
  await q.removeColumn('users', 'verify_code_hash');
  await q.removeColumn('users', 'email_verified_at');
}
