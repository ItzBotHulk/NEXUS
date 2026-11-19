import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.resolve(__dirname, "../prisma/schema.prisma");

if (!fs.existsSync(schemaPath)) {
  console.log(`[switch-db] schema.prisma not found at ${schemaPath}, skipping.`);
  process.exit(0);
}

const dbUrl = process.env.DATABASE_URL || "";
const targetProvider = (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://") || process.argv.includes("postgres"))
  ? "postgresql"
  : "sqlite";

let schema = fs.readFileSync(schemaPath, "utf-8");
const currentProviderMatch = schema.match(/datasource\s+db\s*\{[\s\S]*?provider\s*=\s*"([^"]+)"/);
const currentProvider = currentProviderMatch ? currentProviderMatch[1] : null;

if (currentProvider && currentProvider !== targetProvider) {
  console.log(`[switch-db] Switching Prisma datasource provider from "${currentProvider}" to "${targetProvider}"`);
  schema = schema.replace(
    /(datasource\s+db\s*\{[\s\S]*?provider\s*=\s*)"[^"]+"/,
    `$1"${targetProvider}"`
  );
  fs.writeFileSync(schemaPath, schema, "utf-8");
} else {
  console.log(`[switch-db] Prisma provider is correctly set to "${targetProvider}"`);
}
