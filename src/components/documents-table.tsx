"use client";

import * as React from "react";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableAdvancedToolbar } from "@/components/data-table/data-table-advanced-toolbar";
import { DataTableFilterList } from "@/components/data-table/data-table-filter-list";
import { DataTableFilterMenu } from "@/components/data-table/data-table-filter-menu";
import { DataTableSortList } from "@/components/data-table/data-table-sort-list";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import type { Document } from "@/db/schema";
import { useDataTable } from "@/hooks/use-data-table";
import type { DataTableRowAction, QueryKeys } from "@/types/data-table";
import type {
  getDocuments,
  getDocumentVisibilityCounts,
  getDocumentCreators,
  getDocumentTags,
} from "@/lib/documents-queries";
import { DeleteDocumentsDialog } from "@/components/delete-documents-dialog";
import { FeatureFlagsProvider } from "../app/components/feature-flags-provider";
import { DocumentsTableActionBar } from "@/components/documents-table-action-bar";
import { DocumentsTableToolbarActions } from "@/components/documents-table-toolbar-actions";
import { getDocumentsTableColumns } from "@/components/documents-table-columns";
import { UpdateDocumentSheet } from "@/components/update-document-sheet";

interface DocumentsTableProps {
  promises: Promise<
    [
      Awaited<ReturnType<typeof getDocuments>>,
      Awaited<ReturnType<typeof getDocumentVisibilityCounts>>,
      Awaited<ReturnType<typeof getDocumentCreators>>,
      Awaited<ReturnType<typeof getDocumentTags>>,
    ]
  >;
  queryKeys?: Partial<QueryKeys>;
}

export function DocumentsTable({ promises, queryKeys }: DocumentsTableProps) {
  const [
    { data, pageCount },
    visibilityCounts,
    creatorCounts,
    tags,
  ] = React.use(promises);

  const [rowAction, setRowAction] =
    React.useState<DataTableRowAction<Document> | null>(null);

  const columns = React.useMemo(
    () =>
      getDocumentsTableColumns({
        visibilityCounts,
        creatorCounts,
        setRowAction,
      }),
    [visibilityCounts, creatorCounts],
  );

  const { table, shallow, debounceMs, throttleMs } = useDataTable({
    data,
    columns,
    pageCount,
    enableAdvancedFilter: true,
    initialState: {
      sorting: [{ id: "createdAt", desc: true }],
      columnPinning: { right: ["actions"] },
    },
    queryKeys,
    getRowId: (originalRow) => originalRow.id.toString(),
    shallow: false,
    clearOnDefault: true,
  });

  return (
    <>
      <DataTable
        table={table}
        actionBar={<DocumentsTableActionBar table={table} />}
      >
        <DataTableAdvancedToolbar table={table} toolbarActions={<DocumentsTableToolbarActions table={table} />}>
          <DataTableSortList table={table} align="start" />
          <DataTableFilterList
            table={table}
            shallow={shallow}
            debounceMs={debounceMs}
            throttleMs={throttleMs}
            align="start"
          />
        </DataTableAdvancedToolbar>
      </DataTable>
      <UpdateDocumentSheet
        open={rowAction?.variant === "update"}
        onOpenChange={() => setRowAction(null)}
        document={rowAction?.row.original ?? null}
      />
      <DeleteDocumentsDialog
        open={rowAction?.variant === "delete"}
        onOpenChange={() => setRowAction(null)}
        documents={rowAction?.row.original ? [rowAction?.row.original] : []}
        showTrigger={false}
        onSuccess={() => rowAction?.row.toggleSelected(false)}
      />
    </>
  );
}