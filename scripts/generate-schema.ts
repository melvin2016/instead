import fs from "node:fs/promises";
import { JsonSchema } from "../src/libs/TaxFormRenderer/constants/taxform.schema.ts";

const outputPath = new URL(
    "../src/libs/TaxFormRenderer/constants/taxform.schema.json",
    import.meta.url,
);

await fs.writeFile(outputPath, JSON.stringify(JsonSchema, null, 2));
console.log(`Schema written to ${outputPath.pathname}`);
