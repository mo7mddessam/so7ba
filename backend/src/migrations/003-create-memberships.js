import { DataTypes, literal } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('memberships', {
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
    group_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'groups', key: 'id' },
      onDelete: 'CASCADE',
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'member',
    },
    nickname: { type: DataTypes.STRING(50) },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: literal('now()'),
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: literal('now()'),
    },
  });

  await queryInterface.addConstraint('memberships', {
    fields: ['user_id', 'group_id'],
    type: 'unique',
    name: 'memberships_user_group_unique',
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('memberships');
}
