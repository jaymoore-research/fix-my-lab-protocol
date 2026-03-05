import { FlaskConical } from "lucide-react";

export function Header() {
  return (
    <header className="bg-primary-700 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
        <FlaskConical className="h-7 w-7 text-primary-200" />
        <h1 className="text-xl font-semibold tracking-tight">
          Fix My Lab Protocol
        </h1>
      </div>
    </header>
  );
}
