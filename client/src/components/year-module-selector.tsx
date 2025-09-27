import { ChevronRight, Lock, BookOpen, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ModuleData {
  id: string;
  name: string;
  description: string;
  quizCount: number;
  examCount: number;
  isLocked: boolean;
}

interface YearData {
  id: string;
  name: string;
  description: string;
  modules: ModuleData[];
}

interface YearModuleSelectorProps {
  years: YearData[];
  selectedYearId?: string;
  onSelectYear: (yearId: string) => void;
  onSelectModule: (moduleId: string) => void;
}

export function YearModuleSelector({
  years,
  selectedYearId,
  onSelectYear,
  onSelectModule,
}: YearModuleSelectorProps) {
  const selectedYear = years.find(year => year.id === selectedYearId);

  if (!selectedYear) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Select Your Academic Year</h2>
        <p className="text-muted-foreground">Choose the year you want to study</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {years.map((year) => (
            <Card
              key={year.id}
              className="cursor-pointer hover-elevate"
              onClick={() => onSelectYear(year.id)}
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {year.name}
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </CardTitle>
                <p className="text-sm text-muted-foreground">{year.description}</p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>{year.modules.length} modules</span>
                  <span>
                    {year.modules.reduce((acc, mod) => acc + mod.quizCount, 0)} quizzes
                  </span>
                  <span>
                    {year.modules.reduce((acc, mod) => acc + mod.examCount, 0)} exams
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          onClick={() => onSelectYear("")}
          data-testid="button-back-to-years"
        >
          ← Back to Years
        </Button>
        <div>
          <h2 className="text-2xl font-bold">{selectedYear.name}</h2>
          <p className="text-muted-foreground">{selectedYear.description}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {selectedYear.modules.map((module) => (
          <Card
            key={module.id}
            className={`relative ${module.isLocked ? 'opacity-60' : 'cursor-pointer hover-elevate'}`}
            onClick={() => !module.isLocked && onSelectModule(module.id)}
          >
            {module.isLocked && (
              <div className="absolute inset-0 bg-background/50 backdrop-blur-sm rounded-lg flex items-center justify-center z-10">
                <div className="text-center">
                  <Lock className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-xs font-medium text-muted-foreground">Subscription Required</p>
                </div>
              </div>
            )}
            
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-lg">
                {module.name}
                {!module.isLocked && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
              </CardTitle>
              <p className="text-sm text-muted-foreground line-clamp-2">{module.description}</p>
            </CardHeader>
            
            <CardContent>
              <div className="flex items-center gap-3">
                <Badge variant="secondary" className="text-xs">
                  <BookOpen className="h-3 w-3 mr-1" />
                  {module.quizCount} quizzes
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  <FileText className="h-3 w-3 mr-1" />
                  {module.examCount} exams
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}