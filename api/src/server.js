import { createServer } from 'node:http';
import { handler } from './app.js';

const port = Number(process.env.PORT) || 8787;
const server = createServer(handler).listen(port, () => console.log(`legacy-api listening on :${port}`));
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => server.close(() => process.exit(0)));
