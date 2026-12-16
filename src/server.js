import 'dotenv/config';
import app from './app.js';
import sequelize from './config/db.js';

await sequelize.authenticate();
console.log('Database connected');
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
