"use cache";

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  gte,
  ilike,
  inArray,
  lte,
  sql,
} from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { documents } from "@/db/schema";

import { filterColumns } from "@/lib/filter-columns";

import type { GetDocumentsSchema } from "./documents-validations";

export async function getDocuments(input: GetDocumentsSchema) {
  cacheLife({ revalidate: 1, stale: 1, expire: 60 });
  cacheTag("documents");

  try {
    const offset = (input.page - 1) * input.perPage;
    const advancedTable =
      input.filterFlag === "advancedFilters" ||
      input.filterFlag === "commandFilters";

    const advancedWhere = filterColumns({
      table: documents,
      filters: input.filters,
      joinOperator: input.joinOperator ?? "and",
    });

    const where = advancedTable
      ? advancedWhere
      : and(
          input.title ? ilike(documents.title, `%${input.title}%`) : undefined,
          input.visibility && input.visibility.length > 0
            ? inArray(documents.visibility, input.visibility)
            : undefined,
          input.createdBy ? ilike(documents.createdBy, `%${input.createdBy}%`) : undefined,
          input.createdAt && input.createdAt.length > 0
            ? and(
                input.createdAt[0]
                  ? gte(
                      documents.createdAt,
                      (() => {
                        const date = new Date(input.createdAt[0]);
                        date.setHours(0, 0, 0, 0);
                        return date;
                      })(),
                    )
                  : undefined,
                input.createdAt[1]
                  ? lte(
                      documents.createdAt,
                      (() => {
                        const date = new Date(input.createdAt[1]);
                        date.setHours(23, 59, 59, 999);
                        return date;
                      })(),
                    )
                  : undefined,
              )
            : undefined,
        );

    const orderBy =
      input.sort && input.sort.length > 0
        ? input.sort.map((item) => {
            const field = item.id;
            const isDesc = item.desc;
            if (field === "id") return isDesc ? desc(documents.id) : asc(documents.id);
            if (field === "title") return isDesc ? desc(documents.title) : asc(documents.title);
            if (field === "visibility") return isDesc ? desc(documents.visibility) : asc(documents.visibility);
            if (field === "createdBy") return isDesc ? desc(documents.createdBy) : asc(documents.createdBy);
            if (field === "createdAt") return isDesc ? desc(documents.createdAt) : asc(documents.createdAt);
            return desc(documents.createdAt); // fallback
          })
        : [desc(documents.createdAt)];

    const { data, total } = await db.transaction(async (tx) => {
      const data = await tx
        .select()
        .from(documents)
        .limit(input.perPage)
        .offset(offset)
        .where(where)
        .orderBy(...orderBy);

      const total = await tx
        .select({
          count: count(),
        })
        .from(documents)
        .where(where)
        .execute()
        .then((res) => res[0]?.count ?? 0);

      return {
        data,
        total,
      };
    });

    const pageCount = Math.ceil(total / input.perPage);
    return { data, pageCount };
  } catch {
    return { data: [], pageCount: 0 };
  }
}

export async function getDocumentVisibilityCounts() {
  cacheLife("hours");
  cacheTag("document-visibility-counts");

  try {
    return await db
      .select({
        visibility: documents.visibility,
        count: count(),
      })
      .from(documents)
      .groupBy(documents.visibility)
      .then((res) =>
        res.reduce(
          (acc, { visibility, count }) => {
            if (visibility) {
              acc[visibility as "public" | "private"] = count;
            }
            return acc;
          },
          {
            public: 0,
            private: 0,
          },
        ),
      );
  } catch {
    return {
      public: 0,
      private: 0,
    };
  }
}

export async function getDocumentCreators() {
  cacheLife("hours");
  cacheTag("document-creators");

  try {
    return await db
      .select({
        createdBy: documents.createdBy,
        count: count(),
      })
      .from(documents)
      .groupBy(documents.createdBy)
      .orderBy(desc(count()))
      .limit(10);
  } catch {
    return [];
  }
}

export async function getDocumentTags() {
  cacheLife("hours");
  cacheTag("document-tags");

  try {
    return await db
      .select({
        tags: documents.tags,
      })
      .from(documents)
      .where(sql`${documents.tags} IS NOT NULL AND array_length(${documents.tags}, 1) > 0`)
      .then((res) => {
        const allTags = new Set<string>();
        res.forEach(({ tags }) => {
          if (tags) {
            tags.forEach((tag) => allTags.add(tag));
          }
        });
        return Array.from(allTags);
      });
  } catch {
    return [];
  }
}