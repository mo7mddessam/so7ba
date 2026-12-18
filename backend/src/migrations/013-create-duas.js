import { DataTypes, literal } from 'sequelize';

const id = {
  type: DataTypes.UUID,
  defaultValue: literal('gen_random_uuid()'),
  primaryKey: true,
};
const uuidRef = (model) => ({
  type: DataTypes.UUID,
  allowNull: false,
  references: { model, key: 'id' },
  onDelete: 'CASCADE',
});
const timestamp = {
  type: DataTypes.DATE,
  allowNull: false,
  defaultValue: literal('now()'),
};

export async function up({ context: q }) {
  await q.createTable('duas', {
    id,
    group_id: uuidRef('groups'),
    user_id: uuidRef('users'),
    text: { type: DataTypes.STRING(300), allowNull: false },
    created_at: timestamp,
    updated_at: timestamp,
  });

  await q.createTable('dua_amens', {
    id,
    dua_id: uuidRef('duas'),
    user_id: uuidRef('users'),
    created_at: timestamp,
    updated_at: timestamp,
  });

  await q.addConstraint('dua_amens', {
    fields: ['dua_id', 'user_id'],
    type: 'unique',
    name: 'dua_amens_unique',
  });
}

export async function down({ context: q }) {
  await q.dropTable('dua_amens');
  await q.dropTable('duas');
}
