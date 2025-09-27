import { YearModuleSelector } from '../year-module-selector';

export default function YearModuleSelectorExample() {
  const mockYears = [
    {
      id: "year1",
      name: "Year 1",
      description: "Foundation courses in basic medical sciences",
      modules: [
        {
          id: "anatomy",
          name: "Human Anatomy",
          description: "Study of the structure of the human body",
          quizCount: 12,
          examCount: 3,
          isLocked: false,
        },
        {
          id: "physiology",
          name: "Physiology",
          description: "Understanding how the body functions",
          quizCount: 15,
          examCount: 4,
          isLocked: false,
        },
        {
          id: "biochemistry",
          name: "Biochemistry",
          description: "Chemical processes within living organisms",
          quizCount: 10,
          examCount: 2,
          isLocked: true,
        },
      ],
    },
    {
      id: "year2",
      name: "Year 2",
      description: "Advanced medical sciences and pathology",
      modules: [
        {
          id: "pathology",
          name: "Pathology",
          description: "Study of disease and its causes",
          quizCount: 18,
          examCount: 5,
          isLocked: true,
        },
        {
          id: "pharmacology",
          name: "Pharmacology",
          description: "Study of drugs and their effects",
          quizCount: 14,
          examCount: 3,
          isLocked: true,
        },
      ],
    },
  ];

  return (
    <div className="p-4">
      <YearModuleSelector
        years={mockYears}
        selectedYearId="year1"
        onSelectYear={(yearId) => console.log('Selected year:', yearId)}
        onSelectModule={(moduleId) => console.log('Selected module:', moduleId)}
      />
    </div>
  );
}