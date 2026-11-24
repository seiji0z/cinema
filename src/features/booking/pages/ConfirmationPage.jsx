import { useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";

export default function ConfirmationPage() {
  useDocumentTitle("Booking Confirmed");
  const params = useParams();

  return (
    <div className="space-y-4">
      <div className="bg-surface border border-line rounded-control p-6">
        <h1 className="text-2xl font-bold text-fg">ConfirmationPage</h1>
        <p className="text-fg-muted mt-2 text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
      </div>
    </div>
  );
}
