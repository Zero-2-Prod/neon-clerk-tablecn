"use client";

import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import { useEffect, useState } from "react";

import { ModeToggle } from "@/components/layouts/mode-toggle";
import { Button } from "@/components/ui/button";

export function AuthSection() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Prevent hydration mismatch by not rendering auth components until mounted
  if (!isMounted) {
    return (
      <div className="flex items-center gap-2">
        <ModeToggle />
        <div className="w-8 h-8" /> {/* Placeholder for UserButton */}
      </div>
    );
  }

  return (
    <>
      <SignedOut>
        <SignInButton>
          <Button variant="ghost" size="sm">
            Sign In
          </Button>
        </SignInButton>
        <SignUpButton>
          <Button variant="ghost" size="sm">
            Sign Up
          </Button>
        </SignUpButton>
      </SignedOut>
      <SignedIn>
        <ModeToggle />
        <UserButton />
      </SignedIn>
      <SignedOut>
        <ModeToggle />
      </SignedOut>
    </>
  );
}