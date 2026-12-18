import { DataTypes, literal } from 'sequelize';

const uuidRef = (model) => ({
  type: DataTypes.UUID,
  allowNull: false,
  references: { model, key: 'id' },
  onDelete: 'CASCADE',
});
const timestamp = { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') };

export async function up({ context: q }) {
  await q.createTable('buddies', {
    id: { type: DataTypes.UUID, defaultValue: literal('gen_random_uuid()'), primaryKey: true },
    group_id: uuidRef('groups'),
    requester_id: uuidRef('users'),
    receiver_id: uuidRef('users'),
    status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'pending' },
    created_at: timestamp,
    updated_at: timestamp,
  });
}

export async function down({ context: q }) {
  await q.dropTable('buddies');
}
