import EditListingView from "@/features/listings/dashboard/views/editListingView";

export default async function EditListingPage({ params }: { params: Promise<{ listingId: string }> }) {
    const { listingId } = await params;
    return <EditListingView listingId={listingId} />;
}
