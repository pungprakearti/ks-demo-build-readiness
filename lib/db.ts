import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, {
  ssl: "require",
  max: 1, // important for serverless — keep connections low
  idle_timeout: 20,
  connect_timeout: 10,
});

export default sql;
