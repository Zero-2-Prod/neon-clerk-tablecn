import { Suspense } from "react";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import { Shell } from "@/components/shell";
import { FloatingAIChat } from "@/components/floating-ai-chat";
import { getValidFilters } from "@/lib/data-table";
import type { SearchParams } from "@/types";
import { FeatureFlagsProvider } from "../components/feature-flags-provider";
import { DocumentsTable } from "@/components/documents-table";
import {
  getDocuments,
  getDocumentVisibilityCounts,
  getDocumentCreators,
  getDocumentTags,
} from "@/lib/documents-queries";
import { searchParamsCache } from "@/lib/documents-validations";

interface DocumentsPageProps {
  searchParams: Promise<SearchParams>;
}

export default function DocumentsPage(props: DocumentsPageProps) {
  return (
    <>
      <Shell>
        <Suspense
          fallback={
            <DataTableSkeleton
              columnCount={6}
              filterCount={2}
              cellWidths={[
                "10rem",
                "40rem", 
                "10rem",
                "12rem",
                "10rem",
                "6rem",
              ]}
              shrinkZero
            />
          }
        >
          <FeatureFlagsProvider>
            <DocumentsTableWrapper {...props} />
          </FeatureFlagsProvider>
        </Suspense>
      </Shell>
      <FloatingAIChat />
    </>
  );
}

async function DocumentsTableWrapper(props: DocumentsPageProps) {
  const searchParams = await props.searchParams;
  const search = searchParamsCache.parse(searchParams);

  const validFilters = getValidFilters(search.filters);

  const promises = Promise.all([
    getDocuments({
      ...search,
      filters: validFilters,
    }),
    getDocumentVisibilityCounts(),
    getDocumentCreators(),
    getDocumentTags(),
  ]);

  return <DocumentsTable promises={promises} />;
}