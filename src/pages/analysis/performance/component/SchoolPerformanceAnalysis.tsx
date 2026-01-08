import {
  Box,
  Button,
  FlexiBar,
  FlexiPie,
  FlexiVBar,
  Grid,
  Loader,
  Tabs,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ClassLevelDto, ClassLevelSubjectGradeComparativeAnalysisResponse } from 'generated';
import {
  SchoolPerformanceAnalysisDto,
  SubjectBreakdownPerformanceAnalysisDto,
} from 'pages/analysis/interface';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import ClassArmSubjectBreakdown from './ClassArmSubjectBreakdown';
import GradeAnalysis from './GradeAnalysis';
import PieChartGradeAnalysis from './PieChartGradeAnalysis';

type SPAProps = {
  classLevel?: { label?: string; value?: ClassLevelDto } | undefined;
  schoolPerformanceAnalysis: SchoolPerformanceAnalysisDto[];
  onArmSubjectBreakdown?: (currentView: string) => void;
  subjectBreakdownPerformanceAnalysis?: SubjectBreakdownPerformanceAnalysisDto;
  gradeAnalysis: ClassLevelSubjectGradeComparativeAnalysisResponse[];
  setClassLevel;
  classLevelGradeAnalysis;
  armAnalysis;
};

const SchoolPerformanceAnalysis: React.FC<SPAProps> = ({
  classLevel,
  schoolPerformanceAnalysis,
  onArmSubjectBreakdown,
  subjectBreakdownPerformanceAnalysis,
  gradeAnalysis,
  setClassLevel,
  classLevelGradeAnalysis,
  armAnalysis,
}) => {
  const [sectionCollapse, setSectionCollapse] = useState<boolean>(false);
  const [classLevelPerformance, setClassLevelPerformance] = useState<
    {
      class_level: ClassLevelDto;
      total_students: number;
      xData: any;
      yData: any;
    }[]
  >([]);

  function sortXData(xDataArray) {
    return xDataArray.sort((a, b) => {
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    });
  }

  useEffect(() => {
    const schoolAnalysis =
      (classLevel && schoolPerformanceAnalysis?.length
        ? schoolPerformanceAnalysis?.filter((item) => item.class_level.id === classLevel.value?.id)
        : schoolPerformanceAnalysis
      )?.map((item) => ({
        class_level: item?.class_level,
        total_students: item?.total_students,
        xData: item?.arms_in_class?.map((arm) => item?.class_level?.short_name + ' ' + arm.name),
        yData: item?.term_performances?.map((performance) => ({
          'Class average': parseInt(performance.class_average.toString()),
          'Lowest average': parseInt(performance.lowest_average.toString()),
          'Highest average': parseInt(performance.highest_average.toString()),
        })),
      })) ?? [];
    setClassLevelPerformance(schoolAnalysis);
  }, [classLevel, classLevel?.value?.id, schoolPerformanceAnalysis]);

  const classLevelAnalysis = {};

  // Loop through each class level in the new data structure
  classLevelGradeAnalysis?.forEach((classItem) => {
    const classLevelName = classItem?.class_level?.name || 'Unknown';

    // Access the term grade analysis for each class
    classItem?.term_grade_analysis?.forEach((termAnalysis) => {
      const students = termAnalysis?.total_students || 0;

      // Initialize the class level entry if it doesn't already exist
      if (!classLevelAnalysis[classLevelName]) {
        classLevelAnalysis[classLevelName] = {
          totalStudents: 0,
          totalGrades: 0,
          gradeDistribution: {},
        };
      }

      // Update the total number of students
      classLevelAnalysis[classLevelName].totalStudents += students;

      // Access grade distribution and grade percentages
      const distribution = termAnalysis?.grade_distribution || {};
      const percentages = termAnalysis?.grade_percentages || {};

      // Update the grade distribution for the class level
      for (const grade in distribution) {
        const count = distribution[grade];

        if (!classLevelAnalysis[classLevelName].gradeDistribution[grade]) {
          classLevelAnalysis[classLevelName].gradeDistribution[grade] = 0;
        }

        classLevelAnalysis[classLevelName].gradeDistribution[grade] += count;
        classLevelAnalysis[classLevelName].totalGrades += count;
      }

      // Add the grade percentages to the class level data
      classLevelAnalysis[classLevelName].gradePercentages = percentages;
    });
  });

  return (
    <>
      {classLevel ? (
        <Box
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <Grid default="auto" gap="0" alignItems="start">
            <Text bold>{classLevel.value?.short_name} performance statistics</Text>
            <Text>
              A breakdown of all performance put together for all {classLevel.value?.name} (
              {classLevel.value?.short_name}) class arms
            </Text>
          </Grid>
        </Box>
      ) : null}
      {classLevelPerformance
        ?.sort(
          (a, b) => (a.class_level?.class_order as number) - (b.class_level?.class_order as number),
        )
        ?.map((item, index) => {
          const sortedItemXData = sortXData(item?.xData);
          const classLevelName = item?.class_level?.name;
          const gradeDistribution =
            classLevelName && classLevelAnalysis?.[classLevelName]?.gradeDistribution;

          const pieData =
            gradeDistribution &&
            typeof gradeDistribution === 'object' &&
            Object.keys(gradeDistribution).length > 0
              ? Object.entries(gradeDistribution).map(([grade, count]) => ({
                  name: `${grade}`,
                  tasks: count,
                }))
              : [
                  { name: 'No Data', tasks: 1 },
                  ...['A', 'B', 'C', 'D', 'E', 'F'].map((grade) => ({
                    name: `${grade}`,
                    tasks: 0,
                  })),
                ];

          const sortedPieData = pieData?.sort((a, b) => {
            const gradeA = a.name;
            const gradeB = b.name;
            return gradeA.localeCompare(gradeB);
          });

          return (
            <Box
              key={index}
              margin="10px 0"
              round
              style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              <Box
                width="100%"
                pad="20px 20px"
                style={{
                  borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                {!classLevel ? (
                  <Box style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <Text bold uppercase size="16px">
                      {item.class_level?.short_name}
                    </Text>
                    <Text>{item.class_level?.name}</Text>
                    <Box>
                      <Text>Total Student: </Text>
                      <Text bold>{item.total_students}</Text>
                    </Box>
                  </Box>
                ) : (
                  <Box />
                )}
                <Box>
                  <Button
                    plain
                    onClick={() => {
                      if (classLevel) {
                        setClassLevel(undefined);
                      } else {
                        setClassLevel({
                          label: item.class_level.short_name,
                          value: item.class_level,
                        });
                      }
                    }}
                    iconRight={<i className="saf-arrow-right-1" />}
                  >
                    {classLevel ? 'Hide class analytics' : 'View class analytics'}
                  </Button>
                </Box>
              </Box>
              <Box pad="40px 10px 10px 10px">
                <Media query="(max-width: 480px)">
                  {(matches) =>
                    matches ? (
                      <>
                        <FlexiVBar
                          xAxis
                          yAxis
                          grid="2 2"
                          xData={sortedItemXData}
                          yData={item.yData}
                          tooltip
                          legend
                          colors={[Theme.PrimaryGreen, Theme.PrimaryRed, Theme.PrimaryBlue]}
                          height={300}
                        />
                        <FlexiPie
                          radius={70}
                          formattedTooltip={true}
                          tooltip="light"
                          data={pieData}
                          legend={false}
                          aspect={false}
                          thickness={100}
                          stroke={true}
                        />
                      </>
                    ) : (
                      <>
                        <Box>
                          <Grid
                            default="minmax(auto, 70%) auto minmax(auto, 30%)"
                            sm="1fr"
                            gap="30px"
                            alignItems="center"
                          >
                            <Box style={{ width: '500px' }}>
                              <Text bold size="16px" style={{ padding: '0px 15px' }}>
                                Arm Breakdown
                              </Text>
                              <Box style={{ width: '500px' }}>
                                <FlexiBar
                                  xAxis
                                  yAxis
                                  grid="2 2"
                                  xData={sortedItemXData}
                                  yData={item.yData}
                                  tooltip
                                  legend
                                  colors={[Theme.PrimaryGreen, Theme.PrimaryRed, Theme.PrimaryBlue]}
                                  height={300}
                                />
                              </Box>
                            </Box>
                            <Box style={{ height: '100%' }}>
                              <Text bold size="16px">
                                Grade Breakdown
                              </Text>
                              <Box
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  flexDirection: 'column',
                                }}
                              >
                                {!classLevelGradeAnalysis ||
                                Object.keys(classLevelGradeAnalysis).length === 0 ||
                                !gradeDistribution ||
                                !pieData ||
                                !classLevelGradeAnalysis ? (
                                  <Box pad="100px">
                                    <Loader color={Theme.PrimaryColor} section />
                                  </Box>
                                ) : (
                                  <Box style={{ marginTop: '35px', width: '450px' }}>
                                    <FlexiPie
                                      radius={100}
                                      formattedTooltip={true}
                                      tooltip="light"
                                      data={pieData}
                                      legend={false}
                                      aspect={false}
                                      thickness={100}
                                      stroke={true}
                                    />
                                  </Box>
                                )}
                                <Box
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    gap: '20px',
                                    flexWrap: 'wrap',
                                  }}
                                >
                                  {sortedPieData?.map((item, index) => {
                                    const percentage =
                                      (classLevelName &&
                                        classLevelAnalysis[classLevelName]?.gradePercentages?.[
                                          item.name
                                        ]) ||
                                      '0.00';
                                    return (
                                      <Box
                                        key={index}
                                        style={{
                                          display: 'flex',
                                          gap: '5px',
                                          alignItems: 'center',
                                        }}
                                      >
                                        <Text>{item.name}</Text>
                                        <Text>-</Text>
                                        <Text bold>{item.tasks}</Text>
                                        <Text bold>({percentage}%)</Text>
                                      </Box>
                                    );
                                  })}
                                </Box>
                              </Box>
                            </Box>
                          </Grid>
                        </Box>
                      </>
                    )
                  }
                </Media>
              </Box>
            </Box>
          );
        })}

      {classLevel ? (
        <>
          <Box>
            <Text bold block size="18px">
              Grade Analysis
            </Text>
            <Box style={{ marginTop: '5px' }}>
              <Text color="#6B7280">This is a breakdown of grade scores across all arms</Text>
            </Box>
          </Box>
          {!gradeAnalysis?.[0]?.class_arm_subject_grades ? (
            <Box pad="100px">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            gradeAnalysis?.[0]?.class_arm_subject_grades?.map((arm) => {
              // Find the matching arm in armAnalysis based on arm.id
              const matchingArmAnalysis = armAnalysis?.arm_grade_comparative_analysis?.find(
                (item) => item?.arm?.id === arm?.arm?.id,
              );

              // If there's no matching arm in armAnalysis, return null or handle the case
              // if (!matchingArmAnalysis) return null;

              // Extract the grade_percentages from matching arm in armAnalysis
              const gradeData = matchingArmAnalysis?.term_grade_analysis?.[0];

              return (
                <Box
                  style={{
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: '10px',
                    padding: '20px',
                  }}
                  key={arm?.arm?.id} // Add a unique key for each arm
                >
                  <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Box>
                      <Text block>
                        {classLevel.value?.short_name} <b>{arm?.arm?.name}</b>
                      </Text>
                      <Box style={{ margin: '5px 0 20px' }}>
                        <Text color="#6B7280">
                          Students:{' '}
                          <span style={{ fontWeight: 'bold' }}>
                            {arm?.term_subject_grade_analysis?.[0]?.total_term_students}
                          </span>
                        </Text>
                      </Box>
                    </Box>
                    <Box>
                      <Button
                        color={Theme.PrimaryBackground}
                        fontColor={Theme.PrimaryFontColor}
                        onClick={() => setSectionCollapse(!sectionCollapse)}
                        iconRight={
                          <i className={sectionCollapse ? 'saf-arrow-down-1' : 'saf-arrow-up-2'} />
                        }
                      >
                        {sectionCollapse ? 'Open' : 'Collapse'}
                      </Button>
                    </Box>
                  </Box>
                  {sectionCollapse ? null : (
                    <Tabs padContent="20px 0">
                      <div
                        // @ts-ignore
                        label="Final Grade Breakdown"
                        persist={false}
                      >
                        {/* Pass the gradePercentages from armAnalysis into the PieChart */}
                        <PieChartGradeAnalysis gradeAnalysisData={gradeData} />
                      </div>
                      <div
                        // @ts-ignore
                        label="Grade Breakdown"
                        persist={false}
                      >
                        <GradeAnalysis gradeAnalysisData={arm?.term_subject_grade_analysis?.[0]} />
                      </div>
                      <div
                        // @ts-ignore
                        label="Subject Breakdown"
                        persist={false}
                      >
                        <ClassArmSubjectBreakdown
                          subjectBreakdownPerformanceAnalysis={subjectBreakdownPerformanceAnalysis}
                          arm={arm?.arm?.id}
                        />
                      </div>
                    </Tabs>
                  )}
                </Box>
              );
            })
          )}
        </>
      ) : null}
    </>
  );
};

export default SchoolPerformanceAnalysis;
