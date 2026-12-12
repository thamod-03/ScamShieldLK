import { AcademyWorkspace } from "../../../../../components/academy-workspace";

export default async function AcademyQuizPage({
  params,
}: {
  params: Promise<{ lessonSlug: string }>;
}) {
  const { lessonSlug } = await params;
  return <AcademyWorkspace initialScreen="quiz" lessonSlug={lessonSlug} />;
}
