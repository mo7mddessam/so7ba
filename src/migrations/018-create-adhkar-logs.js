import { DataTypes, literal } from 'sequelize';

const uuidRef = (model) => ({
  type: DataTypes.UUID,
  allowNull: false,
  references: { model, key: 'id' },
  onDelete: 'CASCADE',
});
const flag = { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false };
const timestamp = { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') };

export async function up({ context: q }) {
  await q.createTable('adhkar_logs', {
    id: { type: DataTypes.UUID, defaultValue: literal('gen_random_uuid()'), primaryKey: true },
    group_id: uuidRef('groups'),
    user_id: uuidRef('users'),
    date: { type: DataTypes.DATEONLY, allowNull: false },
    morning: flag,
    evening: flag,
    created_at: timestamp,
    updated_at: timestamp,
  });

  await q.addConstraint('adhkar_logs', {
    fields: ['group_id', 'user_id', 'date'],
    type: 'unique',
    name: 'adhkar_logs_once_a_day',
  });
}

export async function down({ context: q }) {
  await q.dropTable('adhkar_logs');
}
