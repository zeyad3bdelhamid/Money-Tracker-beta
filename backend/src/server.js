import app from './app.js';

const PORT = process.env.PORT || 3001;

app.listen(PORT, (error) => {
  // Express 5 passes startup problems here, e.g. the port is already in use.
  if (error) {
    throw error;
  }
  console.log(`Server listening on http://localhost:${PORT}`);
});
