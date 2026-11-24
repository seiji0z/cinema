import { useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";

export default function SignUpPage() {
  useDocumentTitle("Sign Up");
  const params = useParams();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-surface border border-line rounded-control p-6 w-full max-w-md">
        <h1 className="text-2xl font-bold text-fg">SignUpPage</h1>
        <p className="text-fg-muted mt-2 text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
      </div>
    </div>
  );
}
