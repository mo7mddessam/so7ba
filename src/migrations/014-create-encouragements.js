import { DataTypes, literal } from 'sequelize';

const uuidRef = (model) => ({
  type: DataTypes.UUID,
  allowNull: false,
  references: { model, key: 'id' },
  onDelete: 'CASCADE',
});
const timestamp = { type: DataTypes.DATE, allowNull: false, defaultValue: literal('now()') };

export async function up({ context: q }) {
  await q.createTable('encouragements', {
    id: { type: DataTypes.UUID, defaultValue: literal('gen_random_uuid()'), primaryKey: true },
    group_id: uuidRef('groups'),
    from_id: uuidRef('users'),
    to_id: uuidRef('users'),
    emoji: { type: DataTypes.STRING(10), allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    created_at: timestamp,
    updated_at: timestamp,
  });

  await q.addConstraint('encouragements', {
    fields: ['group_id', 'from_id', 'to_id', 'date'],
    type: 'unique',
    name: 'encouragements_once_a_day',
  });
}

export async function down({ context: q }) {
  await q.dropTable('encouragements');
}
