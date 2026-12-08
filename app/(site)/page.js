import { loadContent } from "../../lib/content.js";
import DesktopOs from "./components/DesktopOs";

export const dynamic = "force-dynamic";

export default async function SitePage() {
  const initialContent = await loadContent();
  return <DesktopOs initialContent={initialContent} />;
}
