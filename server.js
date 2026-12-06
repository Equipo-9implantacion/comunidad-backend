const app = require('./src/app');
const { port } = require('./src/config/env');

app.listen(port, () => console.log(`API en http://localhost:${port}`));
