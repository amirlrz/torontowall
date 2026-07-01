"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export type ListingFormValues = {
    title: string;
    description: string;
    type: "job" | "house";
    phoneNumber: string;
    location: string;
    price: string;
    images: string[];
};

const emptyForm: ListingFormValues = {
    title: "",
    description: "",
    type: "job",
    phoneNumber: "",
    location: "",
    price: "",
    images: [],
};

const MAX_IMAGES = 10;

export default function ListingForm({
    mode,
    listingId,
    initialValues,
}: {
    mode: "create" | "edit";
    listingId?: string;
    initialValues?: Partial<ListingFormValues>;
}) {
    const router = useRouter();
    const [form, setForm] = useState<ListingFormValues>({
        ...emptyForm,
        ...initialValues,
        images: initialValues?.images ?? [],
    });
    const [submitting, setSubmitting] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files?.length) return;

        const remaining = MAX_IMAGES - form.images.length;
        if (remaining <= 0) {
            setError("حداکثر ۱۰ تصویر می‌توانید آپلود کنید.");
            return;
        }

        setUploading(true);
        setError("");

        const toUpload = Array.from(files).slice(0, remaining);
        const newUrls: string[] = [];

        for (const file of toUpload) {
            const fd = new FormData();
            fd.append("file", file);
            const res = await fetch("/api/upload", { method: "POST", body: fd });
            const d = await res.json();
            if (d.success) {
                newUrls.push(d.data.url);
            } else {
                setError(d.message || "خطا در آپلود تصویر");
                break;
            }
        }

        if (newUrls.length) {
            setForm(f => ({ ...f, images: [...f.images, ...newUrls] }));
        }

        setUploading(false);
        e.target.value = "";
    };

    const removeImage = (index: number) => {
        setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== index) }));
    };

    const handleSubmit = async () => {
        if (!form.title || !form.description || !form.phoneNumber || !form.location) {
            setError("لطفاً همه فیلدهای الزامی را تکمیل کنید.");
            return;
        }
        setSubmitting(true);
        setError("");

        const url = mode === "edit" ? `/api/listings/${listingId}` : "/api/listings";
        const method = mode === "edit" ? "PUT" : "POST";

        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title: form.title,
                description: form.description,
                type: form.type,
                phoneNumber: form.phoneNumber,
                location: form.location,
                price: form.price ? parseFloat(form.price) : undefined,
                images: form.type === "house" ? form.images : [],
            }),
        });
        const d = await res.json();
        if (d.success) {
            router.push(`/listing/${mode === "edit" ? listingId : d.data._id}`);
        } else {
            setError(d.message || "خطایی رخ داد");
            setSubmitting(false);
        }
    };

    const inputClass = "w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)] bg-white transition";
    const labelClass = "block text-sm font-medium text-[var(--foreground)]/80 mb-2";

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-[var(--foreground)] mb-1">
                {mode === "edit" ? "ویرایش آگهی" : "ثبت آگهی جدید"}
            </h1>
            <p className="text-sm text-[var(--muted-foreground)] mb-8">
                {mode === "edit" ? "اطلاعات آگهی خود را به‌روزرسانی کنید." : "اطلاعات شغل یا ملک خود را وارد کنید."}
            </p>

            <div className="bg-[var(--card)] rounded-2xl border shadow-sm p-6 sm:p-8 flex flex-col gap-5"
                style={{ borderColor: "var(--border)" }}>
                <div>
                    <label className={labelClass}>نوع آگهی *</label>
                    <div className="flex gap-3">
                        {(["job", "house"] as const).map(t => (
                            <button key={t} type="button"
                                onClick={() => setForm(f => ({ ...f, type: t, images: t === "job" ? [] : f.images }))}
                                className={`flex-1 py-3 rounded-xl text-sm font-semibold border transition ${
                                    form.type === t
                                        ? "text-white shadow-sm"
                                        : "bg-white text-[var(--muted-foreground)] border-[var(--border)] hover:bg-gray-50"
                                }`}
                                style={form.type === t ? {
                                    backgroundColor: t === "job" ? "var(--primary)" : "var(--secondary)",
                                    borderColor: t === "job" ? "var(--primary)" : "var(--secondary)",
                                } : undefined}>
                                {t === "job" ? "💼 شغلی" : "🏠 مسکونی"}
                            </button>
                        ))}
                    </div>
                </div>

                {form.type === "house" && (
                    <div>
                        <label className={labelClass}>
                            تصاویر ملک <span className="text-[var(--muted-foreground)] font-normal">(حداکثر {MAX_IMAGES} تصویر)</span>
                        </label>

                        {form.images.length > 0 && (
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-3">
                                {form.images.map((url, i) => (
                                    <div key={url} className="relative aspect-square rounded-lg overflow-hidden border group"
                                        style={{ borderColor: "var(--border)" }}>
                                        <Image src={url} alt={`تصویر ${i + 1}`} fill className="object-cover" sizes="120px" />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(i)}
                                            className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {form.images.length < MAX_IMAGES && (
                            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-50 transition"
                                style={{ borderColor: "var(--border)" }}>
                                <span className="text-sm text-[var(--muted-foreground)]">
                                    {uploading ? "در حال آپلود..." : "📷 کلیک کنید یا تصاویر را بکشید"}
                                </span>
                                <span className="text-xs text-[var(--muted-foreground)] mt-1">JPEG, PNG, WebP — حداکثر ۵ مگابایت</span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple
                                    className="hidden"
                                    disabled={uploading}
                                    onChange={handleImageUpload}
                                />
                            </label>
                        )}
                    </div>
                )}

                <div>
                    <label className={labelClass}>عنوان *</label>
                    <input className={inputClass} value={form.title} placeholder="مثلاً: آپارتمان ۲ خوابه برای اجاره"
                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                        style={{ borderColor: "var(--border)" }} />
                </div>

                <div>
                    <label className={labelClass}>توضیحات *</label>
                    <textarea className={inputClass} rows={5} value={form.description}
                        placeholder="جزئیات شغل یا ملک را شرح دهید..."
                        onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                        style={{ borderColor: "var(--border)" }} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className={labelClass}>شماره تماس *</label>
                        <input className={inputClass} value={form.phoneNumber} placeholder="09120000000"
                            onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))}
                            style={{ borderColor: "var(--border)" }} />
                    </div>
                    <div>
                        <label className={labelClass}>موقعیت مکانی / شهر *</label>
                        <input className={inputClass} value={form.location} placeholder="مثلاً: تهران"
                            onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                            style={{ borderColor: "var(--border)" }} />
                    </div>
                </div>

                <div>
                    <label className={labelClass}>
                        قیمت / حقوق <span className="text-[var(--muted-foreground)] font-normal">(اختیاری)</span>
                    </label>
                    <input className={inputClass} value={form.price} placeholder="مثلاً: ۲۵۰۰۰۰۰ (اجاره ماهانه یا حقوق)"
                        type="number" min="0"
                        onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                        style={{ borderColor: "var(--border)" }} />
                </div>

                {error && <p className="text-[var(--destructive)] text-sm bg-red-50 px-4 py-3 rounded-xl">{error}</p>}

                <div className="flex gap-3 pt-2">
                    <button onClick={() => router.back()}
                        className="flex-1 py-3 border rounded-xl text-sm font-medium hover:bg-gray-50 transition"
                        style={{ borderColor: "var(--border)" }}>
                        انصراف
                    </button>
                    <button onClick={handleSubmit} disabled={submitting || uploading}
                        className="flex-1 py-3 text-white rounded-xl text-sm font-medium transition disabled:opacity-50 shadow-sm hover:opacity-90"
                        style={{ backgroundColor: "var(--primary)" }}>
                        {submitting ? "در حال ارسال..." : mode === "edit" ? "ذخیره تغییرات" : "ثبت آگهی"}
                    </button>
                </div>
            </div>
        </div>
    );
}
