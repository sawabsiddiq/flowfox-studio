'use client';

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const router = useRouter();
  
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-center">
      <div className="max-w-md space-y-4">
        <div className="text-6xl font-bold text-destructive">!</div>
        <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
        <p className="text-lg text-muted-foreground">
          We&apos;re sorry, but something went wrong on our end. Please try again.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={() => reset()}>
            Try again
          </Button>
          <Button variant="outline" onClick={() => router.push("/")}>
            Go to homepage
          </Button>
        </div>
      </div>
    </div>
  );
}