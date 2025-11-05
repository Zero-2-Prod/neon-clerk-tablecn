"use client";

import type { Table } from "@tanstack/react-table";
import { Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Document } from "@/db/schema";
import { exportTableToCSV } from "@/lib/export";

import { CreateDocumentSheet } from "@/components/create-document-sheet";
import { DeleteDocumentsDialog } from "@/components/delete-documents-dialog";

interface DocumentsTableToolbarActionsProps {
  table: Table<Document>;
}

export function DocumentsTableToolbarActions({
  table,
}: DocumentsTableToolbarActionsProps) {
  return (
    <div className="flex items-center gap-2">
      <CreateDocumentSheet>
        <Button variant="outline" size="sm">
          <Plus />
          <span className="hidden sm:inline">New document</span>
          <span className="sm:hidden">Add</span>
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
        <Download />
        Export
      </Button>
      {/**
       * Other actions can be added here.
       * For example, import, view, etc.
       */}
    </div>
  );
}