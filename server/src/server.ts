import { app } from './app.js';
import { config } from './config.js';
import { startReminders } from './services/reminders.js';

startReminders();
app.listen(config.port, () => console.log(`Gullak365 on http://localhost:${config.port}`));
