import { StudentCareerContext } from '../services/geminiService';

export const buildStudentCareerContext = (params: {
  user?: any;
  currentScreen?: string;
  currentContext?: string;
  selectedDegree?: any;
  favoriteIds?: string[];
}): StudentCareerContext => {
  const { user, currentScreen, currentContext, selectedDegree, favoriteIds } = params || {};
  return {
    studentName: user?.name || 'Pakistani Student',
    city: user?.city || 'Pakistan',
    province: user?.province || 'Punjab',
    educationLevel: user?.educationLevel || 'Intermediate / FSc',
    academicPercentage: user?.academicPercentage || '75%',
    careerStage: selectedDegree ? selectedDegree.category : 'Exploring',
    currentScreen: currentScreen || 'landing',
    pageDescription: currentContext || 'Dreampath AI career guidance',
    assessmentProgress: {
      step: 1,
      answeredCount: 0,
      totalQuestions: 12,
      completed: false,
    },
    selectedDegree: selectedDegree ? {
      id: selectedDegree.id,
      title: selectedDegree.title,
      domain: selectedDegree.domain || 'General',
      category: selectedDegree.category || 'General',
      duration: selectedDegree.duration || '4 Years',
      summary: selectedDegree.summary || '',
      universities: selectedDegree.universities || [],
      salaryBenchmarks: selectedDegree.salaryBenchmarks || [],
      keySkills: selectedDegree.keySkills || [],
    } : undefined,
    savedDegrees: favoriteIds || [],
  };
};
