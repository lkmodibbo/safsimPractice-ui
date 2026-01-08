import { Box, FlexiBar, FlexiVBar } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import Media from 'react-media';
const BreackdownBarChart: React.FC<{ xData: any; yData: any }> = ({ xData, yData }) => {
  return (
    <Media query="(max-width: 480px)">
      {(matches) =>
        matches ? (
          <>
            <Box pad="20px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <FlexiVBar
                xAxis
                yAxis
                grid="2 2"
                xData={xData}
                yData={yData?.map((data) => ({
                  present: data?.total_present,
                  late: data?.total_late,
                  absent: data?.total_absent,
                  'Not Taken': data?.total_not_taken,
                }))}
                tooltip
                legend
                colors={[
                  Theme.PrimaryGreen,
                  Theme.PrimaryOrange,
                  Theme.PrimaryRed,
                  Theme.PrimaryGrey,
                ]}
                height={300}
              />
            </Box>
          </>
        ) : (
          <>
            <Box pad="20px 0">
              <FlexiBar
                xAxis
                yAxis
                grid="2 2"
                xData={xData}
                yData={yData?.map((data) => ({
                  present: data?.total_present,
                  late: data?.total_late,
                  absent: data?.total_absent,
                  'Not Taken': data?.total_not_taken,
                }))}
                tooltip
                legend
                colors={[
                  Theme.PrimaryGreen,
                  Theme.PrimaryOrange,
                  Theme.PrimaryRed,
                  Theme.PrimaryGrey,
                ]}
                height={200}
              />
            </Box>
            <Box height="100%" style={{ borderLeft: `1px solid ${Theme.PrimaryBorderColor}` }} />
          </>
        )
      }
    </Media>
  );
};

export default BreackdownBarChart;
