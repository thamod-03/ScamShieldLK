export const academyLessonIds = [
  "fake-job",
  "bank-impersonation",
  "delivery-fee",
  "investment-promise",
  "prize-fee",
  "phishing-link",
] as const;
export type AcademyLessonId = (typeof academyLessonIds)[number];

function apiUrl(): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) throw new Error("unavailable");
  return `${base.replace(/\/+$/, "")}/api/v1/academy/progress`;
}

async function send(token: string, method: "GET" | "PUT" | "DELETE", lessonId?: AcademyLessonId): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(apiUrl(), {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(lessonId ? { "Content-Type": "application/json" } : {}),
      },
      ...(lessonId ? { body: JSON.stringify({ lesson_id: lessonId, consent: true }) } : {}),
      cache: "no-store",
    });
  } catch {
    throw new Error("unavailable");
  }
  if (response.status === 401) throw new Error("sign_in");
  if (response.status === 503) throw new Error("unavailable");
  if (!response.ok) throw new Error("unavailable");
  if (method === "DELETE" || method === "PUT") return null;
  try {
    return await response.json();
  } catch {
    throw new Error("unavailable");
  }
}

export async function loadAcademyProgress(token: string): Promise<AcademyLessonId[]> {
  const result = await send(token, "GET");
  if (!result || typeof result !== "object") throw new Error("unavailable");
  const lessons = (result as Record<string, unknown>).completed_lessons;
  if (!Array.isArray(lessons) || lessons.length > academyLessonIds.length ||
      !lessons.every((lesson) => academyLessonIds.includes(lesson as AcademyLessonId))) {
    throw new Error("unavailable");
  }
  return lessons as AcademyLessonId[];
}

export async function saveAcademyCompletion(token: string, lessonId: AcademyLessonId): Promise<void> {
  await send(token, "PUT", lessonId);
}

export async function deleteAcademyProgress(token: string): Promise<void> {
  await send(token, "DELETE");
}
