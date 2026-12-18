import { DataTypes, literal } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('join_requests', {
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
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending',
    },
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

  await queryInterface.addConstraint('join_requests', {
    fields: ['user_id', 'group_id'],
    type: 'unique',
    name: 'join_requests_user_group_unique',
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('join_requests');
}
