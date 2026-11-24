import { useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";

export default function ImmersiveStepPage() {
  useDocumentTitle("Immersive Seat View");
  const params = useParams();

  return (
    <div className="space-y-4">
      <div className="bg-surface border border-line rounded-control p-6">
        <h1 className="text-2xl font-bold text-fg">ImmersiveStepPage</h1>
        <p className="text-fg-muted mt-2 text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
      </div>
    </div>
  );
}
