import type {
  Course,
  Question,
  Task,
  TaskResult,
  LessonProgress,
  VideoPlaybackPayload,
} from "@/types";

export type StudentEnrollmentCourse = Partial<Course> & {
  id: number;
  title: string;
  cover_image?: string | null;
  total_duration?: number | null;
  students_count?: number;
  next_lesson_id?: number | null;
};

export interface StudentEnrollment {
  id: number;
  status: "pending" | "approved" | "rejected" | "suspended";
  course_id: number;
  created_at?: string;
  enrolled_at?: string;
  course: StudentEnrollmentCourse | null;
}

export interface StudentTaskAnswer {
  questionId: string;
  answer: string;
}

export interface InProgressLesson {
  id: number;
  title: string;
  watched_percent: number;
  last_position?: number | null;
  duration_seconds?: number | null;
  course: {
    id: number;
    title: string;
    cover_image?: string | null;
  };
  section: {
    id: number;
    title: string;
  };
}

export interface LessonDetail {
  id: number;
  title: string;
  description?: string;
  video_id?: string;
  playback: VideoPlaybackPayload | null;
  video_provider: "youtube" | "hls";
  duration?: number;
  order: number;
  is_preview?: boolean;
  is_published: boolean;
}

export interface CourseProgressSummary {
  total_lessons: number;
  completed_count: number;
  completed_lesson_ids?: number[];
  percent: number;
  course_complete: boolean;
}

export type { Course, Question, Task, TaskResult, LessonProgress, VideoPlaybackPayload };
