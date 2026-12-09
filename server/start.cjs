// Start file for hosts that load the app with require() (Hostinger / Passenger).
// index.js is an ES module with top-level await, so it is loaded with import().
import('./index.js').catch((err) => {
  console.error('EaSee Live failed to start:', err && err.message);
  process.exit(1);
});
