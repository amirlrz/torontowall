"use client";
import { useEffect, useState } from "react";
import ListingForm, { ListingFormValues } from "./listingForm";

export default function EditListingView({ listingId }: { listingId: string }) {
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [initialValues, setInitialValues] = useState<Partial<ListingFormValues> | null>(null);

    useEffect(() => {
        fetch(`/api/listings/${listingId}`)
            .then(r => r.json())
            .then(d => {
                if (d.success) {
                    setInitialValues({
                        title: d.data.title,
                        description: d.data.description,
                        type: d.data.type,
                        phoneNumber: d.data.phoneNumber,
                        location: d.data.location,
                        price: d.data.price != null ? String(d.data.price) : "",
                        images: d.data.images ?? [],
                    });
                } else {
                    setNotFound(true);
                }
            })
            .catch(() => setNotFound(true))
            .finally(() => setLoading(false));
    }, [listingId]);

    if (loading) {
        return <div className="text-center py-20 text-[var(--muted-foreground)]">در حال بارگذاری...</div>;
    }

    if (notFound || !initialValues) {
        return <div className="text-center py-20 text-[var(--muted-foreground)]">آگهی پیدا نشد.</div>;
    }

    return <ListingForm mode="edit" listingId={listingId} initialValues={initialValues} />;
}
