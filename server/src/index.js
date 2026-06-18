import app from "./app.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`NexusGraph server running on port ${PORT} [${process.env.NODE_ENV}]`);
});
