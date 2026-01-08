import { Box, FlexiVBar, Grid, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ArmDto, ClassLevelDto } from 'generated';
import { SubjectBreakdownPerformanceAnalysisDto } from 'pages/analysis/interface';
import { useEffect, useState } from 'react';
import Media from 'react-media';

type CASBProps = {
  subjectBreakdownPerformanceAnalysis?: SubjectBreakdownPerformanceAnalysisDto;
  arm?: string;
};

type SubjectBreakdownDto = {
  class_level: ClassLevelDto;
  arm: ArmDto;
  xData: string[];
  yData: {
    'Class average': number;
    'Lowest average': number;
    'Highest average': number;
  }[];
};

const ClassArmSubjectBreakdown: React.FC<CASBProps> = ({
  subjectBreakdownPerformanceAnalysis,
  arm,
}) => {
  const [subjectPerformanceBreakdown, setSubjectPerformanceBreakdown] = useState<
    SubjectBreakdownDto[] | undefined
  >(undefined);
  useEffect(() => {
    if (subjectBreakdownPerformanceAnalysis) {
      const { class_level } = subjectBreakdownPerformanceAnalysis;
      const breakdownData: SubjectBreakdownDto[] =
        subjectBreakdownPerformanceAnalysis.subject_performance_analysis.map((item) => {
          const subjects = item.subjects_offered
            .map((subject) => subject.subject_name)
            .filter((subject) => subject !== undefined)
            .sort((a, b) => {
              const nameA = a || '';
              const nameB = b || '';
              return nameA.localeCompare(nameB);
            });
          const performance = item.performance_analysis.sort((a, b) => {
            const nameA = a.subject || '';
            const nameB = b.subject || '';
            return nameA.localeCompare(nameB);
          });
          return {
            class_level: class_level,
            arm: item.arm,
            xData: subjects as string[],
            yData: performance.map((data) => ({
              'Class average': parseInt(data.class_average.toString()),
              'Lowest average': parseInt(data.lowest_score.toString()),
              'Highest average': parseInt(data.highest_score.toString()),
            })),
          };
        });
      setSubjectPerformanceBreakdown(breakdownData);
    }
  }, [subjectBreakdownPerformanceAnalysis]);

  return (
    <>
      {(subjectPerformanceBreakdown || [])
        ?.filter((item) => !arm || item?.arm?.id === arm)
        ?.sort(
          (a, b) => (a.class_level?.class_order as number) - (b.class_level?.class_order as number),
        )
        ?.map((item, index) => {
          return (
            <>
              <Grid default="auto" gap="0" alignItems="start">
                <Text bold>{`${item.class_level.short_name}`} subject performance statistics</Text>
                <Text>
                  A subject breakdown of all performance put together for {item.class_level.name} (
                  {item.class_level.short_name}) {item.arm.name}
                </Text>
              </Grid>
              <Box
                key={index}
                margin="10px 0"
                round
                style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
              >
                <Box pad="40px 10px 10px 10px">
                  <Media query="(max-width: 480px)">
                    {(matches) =>
                      matches ? (
                        <>
                          <FlexiVBar
                            xAxis
                            yAxis
                            grid="2 2"
                            xData={item.xData}
                            yData={item.yData}
                            tooltip
                            legend
                            colors={[Theme.PrimaryGreen, Theme.PrimaryRed, Theme.PrimaryBlue]}
                            height={600}
                          />
                        </>
                      ) : (
                        <>
                          <Box style={{ fontWeight: 'bold', fontSize: '9px' }}>
                            <FlexiVBar
                              xAxis
                              yAxis
                              grid="2 2"
                              xData={item.xData}
                              yData={item.yData}
                              tooltip
                              legend
                              colors={[Theme.PrimaryGreen, Theme.PrimaryRed, Theme.PrimaryBlue]}
                              height={1000}
                            />
                          </Box>
                        </>
                      )
                    }
                  </Media>
                </Box>
              </Box>
            </>
          );
        })}
    </>
  );
};

export default ClassArmSubjectBreakdown;
