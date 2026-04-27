import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6" data-testid="not-found">
      <div className="text-center">
        <div className="font-mono text-blue-600 text-sm mb-4">404</div>
        <h1 className="text-3xl font-display font-medium text-slate-900 mb-3">
          Page not found
        </h1>
        <p className="text-slate-600 mb-8">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link to="/" className="text-blue-600 hover:underline text-sm">
          ← Return home
        </Link>
      </div>
    </div>
  );
}
