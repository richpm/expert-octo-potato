import { homepageModules } from "@/content/homepage";
import { HomeModuleView } from "@/components/home/HomeModules";

/**
 * Homepage — TEMPORARY modular composition (Phase 02).
 * The opening artwork and installation remain subject to founder approval;
 * modules are configured in src/content/homepage.ts.
 */
export default function Home() {
  return (
    <>
      {homepageModules.map((m) => (
        <HomeModuleView key={m.id} module={m} />
      ))}
    </>
  );
}
