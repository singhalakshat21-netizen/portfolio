import Site from "./Site";
import { loadContent } from "../../lib/content.js";

export const dynamic = "force-dynamic";

export default async function Page() {
  return <Site content={await loadContent()} />;
}
