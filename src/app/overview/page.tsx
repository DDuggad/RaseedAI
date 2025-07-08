import { SpendingChatbot } from "@/components/spending-chatbot";
import { SpendingOverview } from "@/components/spending-overview";

export default function OverviewPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-semibold">Spending Overview</h1>
      </div>
      <SpendingChatbot />
      <SpendingOverview />
    </div>
  );
}
