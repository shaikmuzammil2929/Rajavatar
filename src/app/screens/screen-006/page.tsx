import ScreenShell from "@/components/ScreenShell";
import { SCREENS_MANIFEST } from "@/data/screensManifest";

export default function Page() {
  const spec = SCREENS_MANIFEST.find((item) => item.slug === "screen-006")!;
  return <ScreenShell spec={spec} />;
}
