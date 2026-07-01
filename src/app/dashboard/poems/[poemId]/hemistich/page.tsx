import DashboardContent from "@/layout/dashboard/content";
import DashboardPoemsHemistichView from "@/features/poem/protected/views/hemistich"

export default async function DashboardPoemHemistichPage({
    params,
}: {
    params: Promise<{ poemId: string }>;
}) {

    const poemId = await (await params).poemId;

    return (
        <DashboardContent>
            <DashboardPoemsHemistichView poemId={poemId} />
        </DashboardContent>
    );
}
