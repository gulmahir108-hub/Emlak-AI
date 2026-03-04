const path = require("path");
require("ts-node").register({
  project: path.join(__dirname, "../tsconfig.json"),
  transpileOnly: true,
});
const { runCampaignScrape } = require("../lib/scraping/campaignScraper");

async function main() {
  require("dotenv").config({ path: ".env.local" });
  const result = await runCampaignScrape();
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});