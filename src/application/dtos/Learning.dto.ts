export interface UpdateLessonProgressDTO {
  userId: string;
  lessonId: string;
  watchedSeconds?: number;
  completed?: boolean;
}
