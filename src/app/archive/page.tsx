import type { Metadata } from "next";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { EditorialGrid } from "@/components/editorial/EditorialGrid";
import { archiveEntries } from "@/content/archive";

export const metadata: Metadata = { title: "Archive" };

/** Archive — portfolio and historical record, not a shop (Rev 02 §18). */
export default function ArchivePage() {
  return (
    <EditorialPage title="Archive">
      <EditorialGrid entries={archiveEntries} label="Archive entries" />
    </EditorialPage>
  );
}
