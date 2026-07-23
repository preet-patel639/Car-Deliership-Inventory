import 'dotenv/config';
import { createApp } from './app';

const PORT = process.env.PORT ?? 5000;

const app = createApp();

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Car Dealership Inventory API running on http://localhost:${PORT}`);
});
