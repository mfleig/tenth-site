import { once } from "node:events";
import type { FullConfig } from "@playwright/test";
import { startPreview } from "../scripts/serve-static.mjs";

export default async function setup(config: FullConfig) {
  const port = Number(new URL(config.projects[0].use.baseURL!).port);
  const server = startPreview(port);
  await once(server, "listening");
  return () => new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections();
  });
}
