import InquiriesView from "@/components/admin/InquiriesView";
import Notice, { SetupNotice } from "@/components/admin/Notice";
import PageHeader from "@/components/admin/PageHeader";
import { getInquiries } from "@/lib/admin-data";

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  const [{ inquiries, tracking, error }, { id }] = await Promise.all([getInquiries(), searchParams]);
  return (
    <div>
      <PageHeader title="Inquiries" text="Every request sent through the website. Open one to reply or update its status." />
      {error ? <Notice title="Inquiries could not be loaded">{error}</Notice> : !tracking && <SetupNotice />}
      {!error && (
        <InquiriesView
          inquiries={inquiries}
          tracking={tracking}
          initialId={typeof id === "string" ? id : undefined}
          emptyText="No inquiries yet. New requests from the website will appear here."
        />
      )}
    </div>
  );
}
