import { Box, FlexiBar, FlexiVBar, Select, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import { SelectOptionType } from 'utils/types';
type CompareSessionTermProps = {
  groupedTermsBySessions: any;
  compareSessionTerm?: SelectOptionType | undefined;
  comparativeAnalysis?: any[];
  setCurrentView?: (currentView: string) => void;
  setComapareSessionTerm?: (data: SelectOptionType) => void;
};
const CompareSessionAndTerm: React.FC<CompareSessionTermProps> = ({
  groupedTermsBySessions,
  compareSessionTerm,
  comparativeAnalysis,
  setCurrentView,
  setComapareSessionTerm,
}) => {
  const [tagValue, setTagValue] = useState<string | undefined>(
    compareSessionTerm?.label || undefined,
  );
  const [comparativeAnalysisChart, setComparativeAnalysisChart] = useState<any[] | undefined>([]);

  const handleCompareSessionTerm = (data: SelectOptionType) => {
    if (!data) {
      setCurrentView?.('school');
    } else {
      setTagValue(data?.label);
      setComapareSessionTerm?.(data);
    }
  };

  useEffect(() => {
    const filtered = comparativeAnalysis?.map((item) => {
      return {
        class_level: item.class_level,
        total_students: item.total_students,
        xData: item.class_stats.map(
          (data) => data.term_dto.session.name + ' ' + data.term_dto.school_term_definition.name,
        ),
        yData: item.class_stats.map((data) => ({
          'Class average': parseInt(data.class_average.toString()),
          'Lowest average': parseInt(data.lowest_average.toString()),
          'Highest average': parseInt(data.highest_average.toString()),
        })),
      };
    });
    setComparativeAnalysisChart(filtered);
  }, [comparativeAnalysis]);

  return (
    <>
      <Box>
        <Select
          isClearable
          label="Compare to:"
          spaceTop
          value={compareSessionTerm || ''}
          options={Object.values(groupedTermsBySessions)
            .flat()
            .map((item: any) => ({
              label: `${
                item.session.name + ' ' + item.school_term_definition?.term_definition?.description
              }`,
              value: item,
            }))}
          onChange={handleCompareSessionTerm}
          style={{ width: '30%' }}
        />
        {tagValue ? (
          <Box pad="30px 0 0 0">
            <Tag
              onClose={() => {
                setTagValue(undefined);
                setCurrentView?.('school');
              }}
              round
              spaceRight
            >
              {tagValue}
            </Tag>
          </Box>
        ) : null}
      </Box>
      {comparativeAnalysisChart
        ?.sort(
          (a, b) => (a.class_level?.class_order as number) - (b.class_level?.class_order as number),
        )
        ?.map((item, index) => {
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
                <Box style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <Text bold uppercase size="16px">
                    {item.class_level?.short_name}
                  </Text>
                  <Text>{item.class_level?.name}</Text>
                </Box>
                <Box>
                  <Text>Total Student: </Text>
                  <Text bold>{item.total_students}</Text>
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
                          xData={item.xData}
                          yData={item.yData}
                          tooltip
                          legend
                          colors={[Theme.PrimaryGreen, Theme.PrimaryRed, Theme.PrimaryBlue]}
                          height={300}
                        />
                      </>
                    ) : (
                      <>
                        <FlexiBar
                          xAxis
                          yAxis
                          grid="2 2"
                          xData={item.xData}
                          yData={item.yData}
                          tooltip
                          legend
                          colors={[Theme.PrimaryGreen, Theme.PrimaryRed, Theme.PrimaryBlue]}
                          height={300}
                        />
                      </>
                    )
                  }
                </Media>
              </Box>
            </Box>
          );
        })}
    </>
  );
};

export default CompareSessionAndTerm;
