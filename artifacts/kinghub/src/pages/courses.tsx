import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { CourseCard } from "@/components/shared/course-card";
import { useGetCourses, useGetPopularCourses } from "@workspace/api-client-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Compass } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const CATEGORIES = ["All", "Java", "C++", "Python", "Web Development", "AI", "Cyber Security", "Data Structures", "Design", "Business"];

export default function Courses() {
  const [category, setCategory] = useState("All");
  
  const { data: popular } = useGetPopularCourses();
  const { data: courses, isLoading } = useGetCourses({ 
    category: category === "All" ? undefined : category 
  });

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">Academy</h1>
        <p className="text-muted-foreground">Master new skills. Learn from experts. Build your future.</p>
      </div>

      {/* Popular Section */}
      {popular && popular.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <Compass className="h-6 w-6 text-emerald-500" />
            <h2 className="text-2xl font-display font-bold text-white">Popular Paths</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {popular.slice(0, 4).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      )}

      {/* Explore Section */}
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">Browse All Courses</h2>
      </div>

      <ScrollArea className="w-full whitespace-nowrap mb-8 pb-4">
        <Tabs value={category} onValueChange={setCategory} className="w-full">
          <TabsList className="bg-white/5 border border-white/10 p-1 h-auto flex space-x-2">
            {CATEGORIES.map(cat => (
              <TabsTrigger 
                key={cat} 
                value={cat}
                className="rounded-full px-6 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white text-white/60 hover:text-white"
              >
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <ScrollBar orientation="horizontal" className="invisible" />
      </ScrollArea>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : courses?.length === 0 ? (
        <div className="text-center py-20 glass-card rounded-2xl border-dashed border-white/20">
          <h3 className="text-xl font-bold text-white mb-2">No courses found</h3>
          <p className="text-muted-foreground">We couldn't find any courses in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
          {courses?.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
