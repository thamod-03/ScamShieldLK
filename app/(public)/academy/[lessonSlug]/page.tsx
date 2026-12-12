import { AcademyWorkspace } from "../../../../components/academy-workspace";

export default async function AcademyLessonPage({
  params,
}: {
  params: Promise<{ lessonSlug: string }>;
}) {
  const { lessonSlug } = await params;
  return <AcademyWorkspace initialScreen="lesson" lessonSlug={lessonSlug} />;
}
