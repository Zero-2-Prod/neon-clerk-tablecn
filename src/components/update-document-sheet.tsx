"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader } from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { updateDocument } from "@/lib/documents-actions";
import { updateDocumentSchema } from "@/lib/documents-validations";
import type { Document } from "@/db/schema";
import * as z from "zod";

// Define a form schema for updates
const formSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  content: z.string().optional(),
  visibility: z.enum(["public", "private"]).optional(),
});

type FormData = z.infer<typeof formSchema>;

interface UpdateDocumentSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: Document | null;
}

export function UpdateDocumentSheet({ 
  open, 
  onOpenChange, 
  document 
}: UpdateDocumentSheetProps) {
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      visibility: "private",
    },
  });

  // Reset form when document changes
  React.useEffect(() => {
    if (document) {
      form.reset({
        title: document.title,
        content: typeof document.content === "string" ? document.content : "",
        visibility: (document.visibility as "public" | "private") || "private",
      });
    }
  }, [document, form]);

  function onSubmit(input: FormData) {
    if (!document) return;

    startTransition(async () => {
      const { error } = await updateDocument({
        id: document.id,
        ...input,
      });

      if (error) {
        toast.error(error);
        return;
      }

      onOpenChange(false);
      toast.success("Document updated");
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Edit Document</SheetTitle>
          <SheetDescription>
            Update the document details and content.
          </SheetDescription>
        </SheetHeader>
        {document && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-6 px-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Document title..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="visibility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Visibility</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select visibility" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="private">Private</SelectItem>
                        <SelectItem value="public">Public</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Start writing your document..." 
                        className="min-h-[200px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <SheetFooter className="gap-2 pt-4 sm:space-x-0">
                <SheetClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </SheetClose>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader className="mr-2 size-4 animate-spin" />}
                  Update Document
                </Button>
              </SheetFooter>
            </form>
          </Form>
        )}
      </SheetContent>
    </Sheet>
  );
}