import { DataTypes } from 'sequelize';

export async function up({ context: q }) {
  await q.removeColumn('quran_logs', 'pages');
  await q.addColumn('quran_logs', 'done', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });
}

export async function down({ context: q }) {
  await q.removeColumn('quran_logs', 'done');
  await q.addColumn('quran_logs', 'pages', {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  });
}
