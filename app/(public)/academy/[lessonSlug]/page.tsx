import { AcademyWorkspace } from "../../../../components/academy-workspace";
import { titleMetadata } from "../../../../lib/i18n/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ lessonSlug: string }> }) {
  const { lessonSlug } = await params;
  return titleMetadata(`/academy/${lessonSlug}`);
}

export default async function AcademyLessonPage({
  params,
}: {
  params: Promise<{ lessonSlug: string }>;
}) {
  const { lessonSlug } = await params;
  return <AcademyWorkspace initialScreen="lesson" lessonSlug={lessonSlug} />;
}
