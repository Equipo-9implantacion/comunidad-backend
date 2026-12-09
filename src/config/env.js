require('dotenv').config();

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en el archivo .env');
  process.exit(1);
}

module.exports = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET,
<<<<<<< HEAD
  databaseUrl: process.env.DATABASE_URL,
=======
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
};
