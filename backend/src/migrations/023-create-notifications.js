import { DataTypes, literal } from 'sequelize';

const timestamp = { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') };

export async function up({ context: q }) {
  await q.createTable('notifications', {
    id: { type: DataTypes.UUID, defaultValue: literal('gen_random_uuid()'), primaryKey: true },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    type: { type: DataTypes.STRING(30), allowNull: false },
    data: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    read_at: { type: DataTypes.DATE },
    created_at: timestamp,
    updated_at: timestamp,
  });

  await q.addIndex('notifications', ['user_id', 'created_at']);
}

export async function down({ context: q }) {
  await q.dropTable('notifications');
}
