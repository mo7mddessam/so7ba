import { DataTypes, literal } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('prayer_logs', {
    id: {
      type: DataTypes.UUID,
      defaultValue: literal('gen_random_uuid()'),
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    prayer: { type: DataTypes.STRING(10), allowNull: false },
    status: { type: DataTypes.STRING(10), allowNull: false },
    reason: { type: DataTypes.STRING(50) },
    reason_note: { type: DataTypes.STRING(300) },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') },
  });

  await queryInterface.addConstraint('prayer_logs', {
    fields: ['user_id', 'date', 'prayer'],
    type: 'unique',
    name: 'prayer_logs_user_date_prayer_unique',
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('prayer_logs');
}
