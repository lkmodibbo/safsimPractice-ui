import { Box, PageTitle, Tabs, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import AttendanceAnalysis from './attendance';
import PerformanceAnalysis from './performance';
const Analytics = () => {
  return (
    <Box pad="30px 36px">
      <PageTitle>
        {' '}
        <Text size={Theme.H6}>Analytics</Text>{' '}
      </PageTitle>
      <Box padContent="10px 0" bgColor={Theme.PrimaryWhite}>
        <Tabs
          mode="segmented"
          highlightColor={Theme.PrimaryColor}
          color={Theme.PrimaryColor}
          labelColor={Theme.PrimaryColor}
          padContent="10px 0"
        >
          <div
            // @ts-ignore
            label="Attendance"
            iconRight={<i className="saf-calendar" style={{ fontSize: '16px' }} />}
            persist={false}
          >
            <AttendanceAnalysis />
          </div>
          <div
            // @ts-ignore
            label="Performance"
            iconRight={<i className="saf-send-1" style={{ fontSize: '16px' }} />}
            persist={false}
          >
            <PerformanceAnalysis />
          </div>
        </Tabs>
      </Box>
    </Box>
  );
};

export default Analytics;
