import app from './app';
import sequelize from './config/database';
import './models';

const PORT = process.env.PORT || 4000;

async function start() {
  await sequelize.sync();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
