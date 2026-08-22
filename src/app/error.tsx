"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log for diagnostics — never rendered to users.
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-carbon-950 px-4 text-center">
      <p className="text-eyebrow">Error</p>
      <h1 className="text-display mt-4 text-4xl font-semibold text-steel-100">
        Something went wrong.
      </h1>
      <p className="mt-4 max-w-sm text-steel-400">
        An unexpected error occurred. Please try again.
      </p>
      <div className="mt-8 flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="secondary">Back to home</Button>
      </div>
    </div>
  );
}
