import { DataTypes, literal } from 'sequelize';

const uuidRef = (model) => ({
  type: DataTypes.UUID,
  allowNull: false,
  references: { model, key: 'id' },
  onDelete: 'CASCADE',
});
const timestamp = { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') };

export async function up({ context: q }) {
  await q.createTable('messages', {
    id: { type: DataTypes.UUID, defaultValue: literal('gen_random_uuid()'), primaryKey: true },
    group_id: uuidRef('groups'),
    from_id: uuidRef('users'),
    to_id: uuidRef('users'),
    text: { type: DataTypes.STRING(280), allowNull: false },
    read_at: { type: DataTypes.DATE },
    created_at: timestamp,
    updated_at: timestamp,
  });
  await q.addIndex('messages', ['group_id', 'to_id', 'created_at']);
  await q.addIndex('messages', ['group_id', 'from_id', 'created_at']);
}

export async function down({ context: q }) {
  await q.dropTable('messages');
}
