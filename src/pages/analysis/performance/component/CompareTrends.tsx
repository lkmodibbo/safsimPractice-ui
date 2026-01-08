import { Box, FlexiLine, Select, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import React, { useEffect, useState } from 'react';

type CompareTrendsProps = {
  groupedTermsBySessions: any;
  trendPeriod: { label: string; value: number };
  compareTrendAnalysis?: any[];
  setCurrentView?: (currentView: string) => void;
  setTrendPeriod?: (period: { label: string; value: number }) => void;
};

const CompareTrends: React.FC<CompareTrendsProps> = ({
  groupedTermsBySessions,
  trendPeriod,
  compareTrendAnalysis,
  setCurrentView,
  setTrendPeriod,
}) => {
  const [tagValue, setTagValue] = useState<string | undefined>(trendPeriod?.label || undefined);
  const [compareTrendAnalysisChart, setCompareTrendAnalysisChart] = useState<any[] | undefined>([]);

  const handleTrendPeriod = (data: { label: string; value: number }) => {
    if (!data) {
      setCurrentView?.('school');
    } else {
      setTagValue(data?.label);
      setTrendPeriod?.(data);
    }
  };

  useEffect(() => {
    const filtered = compareTrendAnalysis?.map((item) => {
      const sortedXData = item.class_stats
        .map((data) => data.session)
        .sort((a, b) => {
          const [startA, endA] = a.split('-').map(Number);
          const [startB, endB] = b.split('-').map(Number);
          return startA - startB;
        });

      const sortedYData = sortedXData.map((session) => {
        const correspondingData = item.class_stats.find((data) => data.session === session);
        const classAverage =
          correspondingData?.class_average === 'NaN' ? 1 : correspondingData?.class_average;
        return { 'Class average': parseInt(classAverage.toString()) };
      });

      return {
        class_level: item.class_level,
        xData: sortedXData,
        yData: sortedYData,
      };
    });

    setCompareTrendAnalysisChart(filtered);
  }, [compareTrendAnalysis]);

  return (
    <>
      <Box>
        <Select
          isClearable
          label="Compare to: "
          spaceTop
          value={trendPeriod || ''}
          options={Object.keys(groupedTermsBySessions).map((_item, i) => ({
            label: ++i + ' ' + 'Years',
            value: ++i,
          }))}
          onChange={handleTrendPeriod}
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
              {tagValue + ' ' + 'Years'}
            </Tag>
          </Box>
        ) : null}
      </Box>
      {compareTrendAnalysisChart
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
              </Box>
              <Box pad="40px 10px 10px 10px">
                <FlexiLine
                  xAxis
                  yAxis
                  grid="2 2"
                  xData={item.xData}
                  yData={item.yData}
                  tooltip
                  legend
                  colors={[Theme.PrimaryGrey]}
                  height={300}
                />
              </Box>
            </Box>
          );
        })}
    </>
  );
};

export default CompareTrends;
