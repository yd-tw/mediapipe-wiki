import "dotenv/config";
import { createUploadUrl, objectExists } from "../src/lib/r2";

async function main() {
  const key = `videos/test/${Date.now()}.webm`;
  const url = await createUploadUrl(key, "video/webm");
  const res = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "video/webm" },
    body: "hello",
  });
  console.log("PUT status:", res.status);
  console.log("exists:", await objectExists(key));
}

main();
