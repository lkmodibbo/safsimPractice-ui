import { Box, FlexiPie, Grid, Text } from '@flexisaf/flexibull2';

const PieChartGradeAnalysis = ({ gradeAnalysisData }) => {
  const totalGradeCount = gradeAnalysisData?.grade_distribution;

  const pieData =
    totalGradeCount && Object.keys(gradeAnalysisData?.grade_percentages).length > 0
      ? Object.entries(totalGradeCount).map(([grade, count]) => {
          const percentage = gradeAnalysisData?.grade_percentages[grade] || 0;
          return {
            name: grade,
            tasks: count,
            display: `${count} (${percentage}%)`,
          };
        })
      : [
          { name: 'No Data', tasks: 1, display: '0 (0%)' },
          ...['A', 'B', 'C', 'D', 'E', 'F'].map((grade) => ({
            name: `${grade}`,
            tasks: 0,
            display: '0 (0%)',
          })),
        ];

  const sortedPieData = pieData?.sort((a, b) => {
    const gradeA = a.name;
    const gradeB = b.name;
    return gradeA.localeCompare(gradeB);
  });

  return (
    <>
      Pie Chart
      <Box style={{ height: '100%' }}>
        <Text bold size="16px">
          Grade Breakdown for
        </Text>
        <Grid default="auto" gap="80px" alignItems="center">
          <Box>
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
          <Box
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '20px',
            }}
          >
            {sortedPieData?.map((item, index) => (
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
                <Text bold>{item.display}</Text>
              </Box>
            ))}
          </Box>
        </Grid>
      </Box>
    </>
  );
};

export default PieChartGradeAnalysis;
