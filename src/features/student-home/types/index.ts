import type { LucideIcon } from "lucide-react";

// Mirrors DashboardController@stats (raw JSON, no API Resource exists yet).
export interface DashboardStats {
  enrolled_courses: number;
  completed_lessons: number;
  learning_hours: number;
  completed_courses: number;
  streak: number;
}

export interface ExamResult {
  attempt_id: number;
  lesson_id: number;
  course_id: number;
  lesson_number: number;
  lesson: string;
  course: string;
  score: number;
  passed: boolean;
  date: string; // formatted server-side as "Y/n/j"
}

export interface TaskAttemptQuestion {
  id: number | string;
  question: string;
  options: string[];
  student_answer: string | number | null;
  is_correct: boolean;
  correct_answer?: string | number; // included ONLY when passed === true
}

export interface TaskAttemptDetail {
  id: number;
  task_id: number;
  lesson_id: number;
  course_id: number;
  lesson_number: number;
  lesson_title: string;
  course_title: string;
  course_cover_image: string | null;
  score: number;
  passed: boolean;
  date: string;
  questions: TaskAttemptQuestion[];
}

export interface StudentHomeResponse {
  stats: DashboardStats;
  exam_results: ExamResult[];
  pass_rate: number;
}

// Mirrors ZoomMeetingController@index.
// `attended` = attendance confirmed; `joined` kept optional for backwards compatibility.
export interface ZoomMeeting {
  id: number;
  course_id: number;
  course_name: string;
  title: string;
  description: string | null;
  starts_at: string; // ISO (UTC)
  ends_at: string; // ISO (UTC)
  can_join: boolean;
  attended: boolean;
  joined?: boolean;
}

export interface JoinZoomResponse {
  zoom_link: string;
}

export interface AttendanceSummaryRow {
  course_id: number;
  course_name: string | null;
  attended: number;
  missed: number;
  total_ended: number;
  percent: number | null;
}

export interface StatCardView {
  key: keyof DashboardStats;
  label: string;
  value: string;
  icon: LucideIcon;
}
