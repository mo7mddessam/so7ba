import { DataTypes, literal } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('nafl_logs', {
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
    type: { type: DataTypes.STRING(30), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') },
  });

  await queryInterface.addConstraint('nafl_logs', {
    fields: ['user_id', 'date', 'type'],
    type: 'unique',
    name: 'nafl_logs_user_date_type_unique',
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('nafl_logs');
}
