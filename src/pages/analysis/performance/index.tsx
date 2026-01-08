import { Box, Loader } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { useCallback, useEffect, useState } from 'react';
import useExcelGenerateGradeAnalysis from '../hooks/useExcelGenerateGradeAnalysis';
import useExcelGeneratePerformanceAnalysis from '../hooks/useExcelGeneratePerformanceAnalysis';
import useGradeAnalysis from '../hooks/useGradeAnalysis';
import usePerformanceAnalysis from '../hooks/usePerformanceAnalysis';
import ClassArmSubjectBreakdown from './component/ClassArmSubjectBreakdown';
import CompareSessionAndTerm from './component/CompareSessionAndTerm';
import CompareTrends from './component/CompareTrends';
import PerformanceAnalysisFilters from './component/PerformanceAnalysisFilters';
import SchoolPerformanceAnalysis from './component/SchoolPerformanceAnalysis';

const PerformanceAnalysis = () => {
  const [currentView, setCurrentView] = useState<string>('school');

  const [combinedAnalysis, setCombinedAnalysis] = useState<any>();

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
    currentTermDTO,
  } = useGroupTermsBySessions({});

  const { classLevels } = useClassLevelsFetch();

  const {
    isLoading,
    classLevel,
    compareSessionTerm,
    trendPeriod,
    schoolPerformanceAnalysis,
    subjectBreakdownPerformanceAnalysis,
    classLevelAnalysis,
    armAnalysis,
    comparativeAnalysis,
    compareTrendAnalysis,
    setTerm,
    setClassLevel,
    setTrendPeriod,
    setComapareSessionTerm,
    fetchArmTermGradeComparativeAnalysis,
  } = usePerformanceAnalysis({ currentTerm: currentTermDTO });

  const filterOptions = {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    classLevels,
    classLevel,
  };

  const analysisFilterProps = {
    setCurrentView,
    setClassLevel,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    setTerm,
  };

  const { gradeAnalysis, gradeAnalysisLoading } = useGradeAnalysis({
    termId: selectedTerm?.value?.term_id,
    classLevelId: classLevel?.value?.id,
  });

  const { generateGradeAnalysisExcel } = useExcelGenerateGradeAnalysis();
  const { generatePerformanceAnalysisExcel } = useExcelGeneratePerformanceAnalysis();

  const handlePerformanceAnalysisExcelDownload = () => {
    let filteredData: any = [];

    if (classLevel && schoolPerformanceAnalysis?.length) {
      filteredData = schoolPerformanceAnalysis.filter(
        (item) => item.class_level.id === classLevel.value?.id,
      );
    } else {
      filteredData = schoolPerformanceAnalysis || [];
    }

    const breakdownArray = Array.isArray(subjectBreakdownPerformanceAnalysis)
      ? subjectBreakdownPerformanceAnalysis
      : [subjectBreakdownPerformanceAnalysis];

    const newData = classLevel ? [filteredData, breakdownArray].flat() : filteredData;

    generatePerformanceAnalysisExcel(newData, selectedTerm?.value);
  };

  const fetchAnalysis = useCallback(async () => {
    const combinedAnalysis = await Promise.all(
      classLevelAnalysis?.map((performanceItem: any) => {
        const match = gradeAnalysis.find(
          //@ts-ignore
          (gradeItem) =>
            gradeItem?.class_level?.id === performanceItem?.class_level?.class_level_id,
        );

        const classLevelId = performanceItem?.class_level?.class_level_id;
        const termId = performanceItem?.term_grade_analysis?.[0]?.term?.term_id;

        const fetchedGradeDataPromise = fetchArmTermGradeComparativeAnalysis(classLevelId, termId);

        return fetchedGradeDataPromise.then((fetchedGradeData) => {
          return {
            ...performanceItem,
            class_arm_subject_grades: match?.class_arm_subject_grades || [],
            armsGradeAnalysis: fetchedGradeData?.arm_grade_comparative_analysis,
          };
        });
      }),
    );

    setCombinedAnalysis(combinedAnalysis);
  }, [classLevelAnalysis, gradeAnalysis, fetchArmTermGradeComparativeAnalysis]);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  const handleGradeAnalysisExcelDownload = () => {
    generateGradeAnalysisExcel(combinedAnalysis, selectedTerm?.value);
  };

  return (
    <Box pad="10px 0">
      <Box style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <PerformanceAnalysisFilters
          currentView={currentView}
          filterOptions={filterOptions}
          groupedTermsBySessions={groupedTermsBySessions}
          handleGradeAnalysisExcelDownload={handleGradeAnalysisExcelDownload}
          gradeAnalysisLoading={gradeAnalysisLoading}
          handlePerformanceAnalysisExcelDownload={handlePerformanceAnalysisExcelDownload}
          performanceAnalysisLoading={isLoading}
          {...analysisFilterProps}
        />

        {isLoading ? (
          <Box pad="100px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            {currentView === 'school' && (
              <SchoolPerformanceAnalysis
                classLevel={classLevel}
                setClassLevel={setClassLevel}
                schoolPerformanceAnalysis={schoolPerformanceAnalysis}
                onArmSubjectBreakdown={setCurrentView}
                subjectBreakdownPerformanceAnalysis={subjectBreakdownPerformanceAnalysis}
                gradeAnalysis={gradeAnalysis}
                classLevelGradeAnalysis={classLevelAnalysis}
                armAnalysis={armAnalysis}
              />
            )}
            {currentView === 'subject' && (
              <ClassArmSubjectBreakdown
                subjectBreakdownPerformanceAnalysis={subjectBreakdownPerformanceAnalysis}
              />
            )}
            {currentView === 'compare' && (
              <CompareSessionAndTerm
                groupedTermsBySessions={groupedTermsBySessions}
                compareSessionTerm={compareSessionTerm}
                comparativeAnalysis={comparativeAnalysis}
                setCurrentView={setCurrentView}
                setComapareSessionTerm={setComapareSessionTerm}
              />
            )}
            {currentView === 'trends' && (
              <CompareTrends
                groupedTermsBySessions={groupedTermsBySessions}
                trendPeriod={trendPeriod}
                compareTrendAnalysis={compareTrendAnalysis}
                setCurrentView={setCurrentView}
                setTrendPeriod={setTrendPeriod}
              />
            )}
          </>
        )}
      </Box>
    </Box>
  );
};

export default PerformanceAnalysis;
