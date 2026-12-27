import { bakeTexture, textureNames } from "./recipes";

/* Bakes every surface texture away from the main thread and hands each over as it is done. */
for (const name of textureNames) {
  const texels = bakeTexture(name);
  self.postMessage({ name, texels }, { transfer: [texels.color.buffer, texels.normal.buffer] });
}
self.close();
