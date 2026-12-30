import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(
    `BriefReady backend running on http://localhost:${env.port} (${env.nodeEnv})`
  );
});
