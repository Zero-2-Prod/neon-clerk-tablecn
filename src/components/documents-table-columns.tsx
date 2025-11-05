"use client";

import * as React from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Eye, FileText, Globe, Lock, MoreHorizontal, Trash } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import type { Document } from "@/db/schema";
import type { DataTableRowAction } from "@/types/data-table";

import { formatDate } from "@/lib/format";

interface GetDocumentsTableColumnsProps {
  visibilityCounts: Record<"public" | "private", number>;
  creatorCounts: Array<{ createdBy: string; count: number }>;
  setRowAction: React.Dispatch<React.SetStateAction<DataTableRowAction<Document> | null>>;
}

export function getDocumentsTableColumns({
  visibilityCounts,
  creatorCounts,
  setRowAction,
}: GetDocumentsTableColumnsProps): ColumnDef<Document>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-0.5"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-0.5"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Title" label="Title" />
      ),
      cell: ({ row }) => {
        const title = row.getValue("title") as string;
        return (
          <div className="flex items-center space-x-2">
            <FileText className="size-4 text-muted-foreground" />
            <span className="max-w-[500px] truncate font-medium">
              {title}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "visibility",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Visibility" label="Visibility" />
      ),
      cell: ({ row }) => {
        const visibility = row.getValue("visibility") as "public" | "private";
        return (
          <div className="flex items-center space-x-2">
            {visibility === "public" ? (
              <Globe className="size-4 text-blue-500" />
            ) : (
              <Lock className="size-4 text-gray-500" />
            )}
            <Badge variant={visibility === "public" ? "default" : "secondary"}>
              {visibility}
            </Badge>
          </div>
        );
      },
      filterFn: (row, id, value) => {
        return Array.isArray(value) && value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "createdBy",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Created By" label="Created By" />
      ),
      cell: ({ row }) => {
        const createdBy = row.getValue("createdBy") as string;
        return (
          <div className="max-w-[150px] truncate">
            {createdBy}
          </div>
        );
      },
    },
    {
      accessorKey: "tags",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Tags" label="Tags" />
      ),
      cell: ({ row }) => {
        const tags = row.getValue("tags") as string[] | null;
        if (!tags || tags.length === 0) {
          return <span className="text-muted-foreground">No tags</span>;
        }
        return (
          <div className="flex flex-wrap gap-1">
            {tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
            {tags.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{tags.length - 2}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Created" label="Created" />
      ),
      cell: ({ row }) => {
        const date = row.getValue("createdAt") as Date;
        return (
          <div className="w-[100px]">
            {date ? formatDate(date) : "Unknown"}
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: function Cell({ row }) {
        const document = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label="Open menu"
                variant="ghost"
                className="flex size-8 p-0 data-[state=open]:bg-muted"
              >
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem
                onSelect={() => setRowAction({ row, variant: "update" })}
              >
                <Eye className="mr-2 size-4" aria-hidden="true" />
                View
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => setRowAction({ row, variant: "update" })}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => setRowAction({ row, variant: "delete" })}
              >
                <Trash className="mr-2 size-4" aria-hidden="true" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
  ];
}