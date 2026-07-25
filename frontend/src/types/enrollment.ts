import type { Course } from "@/types/course";

export interface Enrollment {
  id: number;
  student_id: number;
  course_id: number;
  enrolled_at: string;
}

export interface EnrollmentWithCourse extends Enrollment {
  course: Course;
}
