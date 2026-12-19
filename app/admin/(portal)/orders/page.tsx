import InquiriesView from "@/components/admin/InquiriesView";
import Notice, { SetupNotice } from "@/components/admin/Notice";
import PageHeader from "@/components/admin/PageHeader";
import { getInquiries } from "@/lib/admin-data";

/** An order is an inquiry that has moved into production. */
export default async function AdminOrdersPage() {
  const { inquiries, tracking, error } = await getInquiries();
  const orders = inquiries
    .filter((i) => i.status === "in_production" || i.status === "completed")
    // Soonest deadline first; pieces without a date go last
    .sort((a, b) => (a.event_date || "9999").localeCompare(b.event_date || "9999"));

  return (
    <div>
      <PageHeader title="Orders" text="Commissions in production and completed, soonest event first." />
      {error ? <Notice title="Orders could not be loaded">{error}</Notice> : !tracking ? <SetupNotice /> : (
        <InquiriesView
          inquiries={orders}
          statuses={["in_production", "completed"]}
          tracking
          emptyText="No orders yet. Set an inquiry to “In production” and it will appear here."
        />
      )}
    </div>
  );
}
