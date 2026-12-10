import { createApp } from "./app";

const PORT = Number(process.env.PORT || 4000);
const app = createApp();

app.listen(PORT, () => {
  console.log(`Gym Management System API listening on http://localhost:${PORT}`);
});
