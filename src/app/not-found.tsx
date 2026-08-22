import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-carbon-950 px-4 text-center">
      <p className="text-eyebrow">404</p>
      <h1 className="text-display mt-4 text-4xl font-semibold text-steel-100 sm:text-6xl">
        Wrong turn.
      </h1>
      <p className="mt-4 max-w-sm text-steel-400">
        The page you&apos;re looking for doesn&apos;t exist — but the road home does.
      </p>
      <div className="mt-8 flex gap-3">
        <Button href="/">Back to home</Button>
        <Button href="/models" variant="secondary">Browse models</Button>
      </div>
    </div>
  );
}
