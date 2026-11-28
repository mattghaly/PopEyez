// api/index.js — Vercel serverless entry point for the PopEyez API.
// Vercel's file system is read-only except /tmp, so the SQLite file lives there
// and is filled with demo data whenever a fresh instance starts.
import fs from 'fs';

process.env.DB_PATH = process.env.DB_PATH || '/tmp/popeyez.db';
const needsSeed = !fs.existsSync(process.env.DB_PATH);

const { default: express } = await import('express');
const { default: cors } = await import('cors');
const { initSchema } = await import('../backend/db.js');

if (needsSeed) await import('../backend/seed.js');
initSchema();

const routes = {
  auth: (await import('../backend/routes/auth.js')).default,
  users: (await import('../backend/routes/users.js')).default,
  venues: (await import('../backend/routes/venues.js')).default,
  bookings: (await import('../backend/routes/bookings.js')).default,
  events: (await import('../backend/routes/events.js')).default,
  tasks: (await import('../backend/routes/tasks.js')).default,
  budget: (await import('../backend/routes/budget.js')).default,
  sourcing: (await import('../backend/routes/sourcing.js')).default,
  invoices: (await import('../backend/routes/invoices.js')).default,
  guests: (await import('../backend/routes/guests.js')).default,
  misc: (await import('../backend/routes/misc.js')).default,
};

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'PopEyez API' }));
for (const name of ['auth', 'users', 'venues', 'bookings', 'events', 'tasks', 'budget', 'sourcing', 'invoices', 'guests']) {
  app.use(`/api/${name}`, routes[name]);
}
app.use('/api', routes.misc); // comms, feedback, reports, dashboard

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
