import { drawUp } from "./plan";

/* Builds the city away from the main thread and hands its arrays over without copying them. */
const plan = drawUp();
const arrays = Object.values(plan.parts).flatMap((parts) => parts.flatMap(({ position, normal, uv, color, index }) => [position, normal, uv, color, index]));
self.postMessage(plan, { transfer: arrays.map((a) => a.buffer) });
self.close();
