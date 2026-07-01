import ListingsView from "@/features/listings/public/views/listingsView";

type Props = {
    searchParams: Promise<Record<string, string>>;
};

export default function Home({ searchParams }: Props) {
    return <ListingsView searchParams={searchParams} />;
}
