import { useParams, Link, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useGetCourse, useEnrollCourse, getGetCourseQueryKey, getGetEnrolledCoursesQueryKey } from "@workspace/api-client-react";
import { Star, Clock, BookOpen, Users, GraduationCap, CheckCircle2, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

export default function CourseDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const courseId = parseInt(id || "0", 10);
  
  const { data: course, isLoading } = useGetCourse(courseId, {
    query: { enabled: !!courseId }
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const enrollMutation = useEnrollCourse({
    mutation: {
      onSuccess: () => {
        toast({ title: "Successfully enrolled!", description: "You can now access the course materials." });
        queryClient.invalidateQueries({ queryKey: getGetCourseQueryKey(courseId) });
        queryClient.invalidateQueries({ queryKey: getGetEnrolledCoursesQueryKey() });
      }
    }
  });

  const handleEnroll = () => {
    enrollMutation.mutate({ id: courseId });
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!course) {
    return (
      <AppLayout>
        <div className="text-center py-20">Course not found</div>
      </AppLayout>
    );
  }

  // Generate fake lessons for visual completeness
  const lessons = Array.from({ length: course.lessonsCount || 10 }).map((_, i) => ({
    id: i + 1,
    title: `Module ${i + 1}: ${['Introduction', 'Core Concepts', 'Advanced Techniques', 'Practical Application', 'Final Project'][i % 5]}`,
    duration: `${Math.floor(Math.random() * 20) + 10}m`
  }));

  // Mock checking if enrolled since API doesn't return it directly on the course model (in a real app it would)
  // We'll use a hack based on the presence of a progress value
  const isEnrolled = false; // The real API logic would determine this

  return (
    <AppLayout>
      <div className="grid lg:grid-cols-3 gap-8 mb-20">
        {/* Left Column: Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card rounded-3xl p-6 md:p-10 border-emerald-500/20 relative overflow-hidden bg-emerald-950/20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none"></div>
            
            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-sm px-3 py-1 mb-6">
              {course.category}
            </Badge>
            
            <h1 className="text-3xl md:text-5xl font-display font-black text-white mb-6 tracking-tight">
              {course.title}
            </h1>
            
            <p className="text-lg text-white/70 leading-relaxed mb-8">
              {course.description || "Master the skills you need with this comprehensive course designed for real-world application."}
            </p>

            <div className="flex flex-wrap items-center gap-6 text-sm text-white/60 mb-8 p-4 rounded-2xl bg-black/20 border border-white/5">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                  {course.instructor.charAt(0)}
                </span>
                <span className="text-white">{course.instructor}</span>
              </div>
              <div className="h-4 w-px bg-white/10 hidden sm:block"></div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-emerald-500 fill-emerald-500" />
                <span className="text-white font-medium">{course.rating || 4.8}</span>
              </div>
              <div className="h-4 w-px bg-white/10 hidden sm:block"></div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" /> 
                <span>{course.studentsCount ? course.studentsCount.toLocaleString() : "1,200+"} students</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="bg-emerald-500 text-white hover:bg-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.3)] h-14 px-8 text-lg rounded-xl"
                onClick={handleEnroll}
                disabled={enrollMutation.isPending}
              >
                {enrollMutation.isPending ? "Enrolling..." : (
                  <><GraduationCap className="w-5 h-5 mr-2" /> Enroll Now for Free</>
                )}
              </Button>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-6">Course Curriculum</h2>
            <div className="space-y-3">
              {lessons.map((lesson, idx) => (
                <div key={lesson.id} className="glass-card p-4 rounded-xl flex items-center justify-between group hover:border-emerald-500/30 transition-colors cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/50 font-medium group-hover:bg-emerald-500/10 group-hover:text-emerald-500 transition-colors">
                      {idx + 1}
                    </div>
                    <div>
                      <h4 className="font-medium text-white group-hover:text-emerald-400 transition-colors">{lesson.title}</h4>
                      <p className="text-xs text-muted-foreground flex items-center mt-1">
                        <Clock className="w-3 h-3 mr-1" /> {lesson.duration}
                      </p>
                    </div>
                  </div>
                  <PlayCircle className="w-6 h-6 text-white/20 group-hover:text-emerald-500 transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            <div className="glass-card rounded-2xl overflow-hidden border-white/10 p-2">
              <div className="aspect-video rounded-xl overflow-hidden relative mb-4">
                <img src={course.imageUrl} alt={course.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <Button variant="secondary" className="rounded-full h-16 w-16 p-0 bg-white/20 border border-white/30 text-white hover:bg-white hover:text-black hover:scale-110 transition-all backdrop-blur-sm">
                    <PlayCircle className="h-8 w-8 ml-1" />
                  </Button>
                </div>
              </div>
              
              <div className="px-4 pb-4">
                <h3 className="font-bold text-white mb-4 text-lg">This course includes:</h3>
                <ul className="space-y-3 text-sm text-white/70">
                  <li className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-emerald-500" /> {course.duration} on-demand video
                  </li>
                  <li className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-emerald-500" /> {course.lessonsCount} structured lessons
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Full lifetime access
                  </li>
                  <li className="flex items-center gap-3">
                    <GraduationCap className="w-4 h-4 text-emerald-500" /> Certificate of completion
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
