import { existsSync } from "node:fs";
import { join } from "node:path";

import VozApp from "@/components/voz-app";

// Se comprueba en cada petición si existe /public/demo-video.mp4 para incrustarlo sin 404 en consola.
export const dynamic = "force-dynamic";

export default function Page() {
  const hasVideo = existsSync(join(process.cwd(), "public", "demo-video.mp4"));
  return <VozApp hasVideo={hasVideo} />;
}
