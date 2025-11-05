"use client";

import { type Table } from "@tanstack/react-table";
import { Download, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Document } from "@/db/schema";
import { CreateDocumentSheet } from "@/components/create-document-sheet";
import { DeleteDocumentsDialog } from "@/components/delete-documents-dialog";
import { exportTableToCSV } from "@/lib/export";

interface DocumentsTableActionBarProps {
  table: Table<Document>;
}

export function DocumentsTableActionBar({ table }: DocumentsTableActionBarProps) {
  return (
    <div className="flex items-center gap-2">
      {table.getFilteredSelectedRowModel().rows.length > 0 ? (
        <DeleteDocumentsDialog
          documents={table
            .getFilteredSelectedRowModel()
            .rows.map((row) => row.original)}
          onSuccess={() => table.toggleAllRowsSelected(false)}
        />
      ) : null}
      <CreateDocumentSheet>
        <Button variant="outline" size="sm">
          <Plus className="mr-2 size-4" aria-hidden="true" />
          New Document
        </Button>
      </CreateDocumentSheet>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          exportTableToCSV(table, {
            filename: "documents",
            excludeColumns: ["select", "actions"],
          })
        }
      >
        <Download className="mr-2 size-4" aria-hidden="true" />
        Export
      </Button>
    </div>
  );
}