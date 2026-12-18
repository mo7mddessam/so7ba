import { DataTypes, literal } from 'sequelize';

const uuidRef = (model) => ({
  type: DataTypes.UUID,
  allowNull: false,
  references: { model, key: 'id' },
  onDelete: 'CASCADE',
});
const timestamp = { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') };

export async function up({ context: q }) {
  await q.createTable('challenge_logs', {
    id: { type: DataTypes.UUID, defaultValue: literal('gen_random_uuid()'), primaryKey: true },
    group_id: uuidRef('groups'),
    user_id: uuidRef('users'),
    date: { type: DataTypes.DATEONLY, allowNull: false },
    fasting: { type: DataTypes.STRING(10), allowNull: true },
    fasting_points: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    sadaqa: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    created_at: timestamp,
    updated_at: timestamp,
  });

  await q.addConstraint('challenge_logs', {
    fields: ['group_id', 'user_id', 'date'],
    type: 'unique',
    name: 'challenge_logs_once_a_day',
  });
}

export async function down({ context: q }) {
  await q.dropTable('challenge_logs');
}
