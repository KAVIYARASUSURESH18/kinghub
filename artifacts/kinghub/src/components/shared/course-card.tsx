import { Link } from "wouter";
import { Users, BookOpen, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Course } from "@workspace/api-client-react";

export function CourseCard({ course, progress }: { course: Course, progress?: number }) {
  return (
    <Link href={`/courses/${course.id}`} className="block group">
      <div className="glass-card rounded-xl overflow-hidden h-full flex flex-col border-white/5 hover:border-emerald-500/30 transition-all hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]">
        <div className="relative aspect-video overflow-hidden">
          <img src={course.imageUrl} alt={course.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
          <div className="absolute top-3 left-3">
            <Badge className="bg-emerald-500/80 backdrop-blur-md text-white border-0">
              {course.category}
            </Badge>
          </div>
        </div>
        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-bold text-lg text-white mb-2 group-hover:text-emerald-400 transition-colors line-clamp-2">{course.title}</h3>
          
          <p className="text-sm text-white/60 mb-4 flex items-center">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mr-2 text-xs font-bold">
              {course.instructor.charAt(0)}
            </span>
            {course.instructor}
          </p>
          
          <div className="grid grid-cols-2 gap-2 mb-4 mt-auto">
            <div className="flex items-center text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-emerald-500/70" />
              {course.duration}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <BookOpen className="w-3.5 h-3.5 mr-1.5 text-emerald-500/70" />
              {course.lessonsCount} lessons
            </div>
            {course.studentsCount && (
              <div className="flex items-center text-xs text-muted-foreground col-span-2 mt-1">
                <Users className="w-3.5 h-3.5 mr-1.5 text-emerald-500/70" />
                {course.studentsCount.toLocaleString()} students
              </div>
            )}
          </div>
          
          {progress !== undefined && (
            <div className="mt-2 space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-emerald-400">Progress</span>
                <span className="text-white">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2 bg-emerald-950" indicatorClassName="bg-gradient-to-r from-emerald-600 to-emerald-400" />
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
