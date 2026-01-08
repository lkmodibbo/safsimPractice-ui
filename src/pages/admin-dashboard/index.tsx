import { Box, Tabs } from '@flexisaf/flexibull2';
import usePermissions from 'general-hooks/usePermissions';
import PerformanceAnalysis from 'pages/analysis/performance';
import { useMemo } from 'react';
import { PRIVILEGES } from 'utils/privileges';
import AttendanceAnalytics from '../analysis/attendance';
import SchoolSummary from './schoolSummary';

const AdminDashboard = () => {
  const mobileView = window?.screen.width < 480;

  // ####### S T A R T   :  P E R M I S S I O N
  const { checkPermission } = usePermissions();
  const dashboardSummaryView_P = useMemo(
    () => checkPermission(PRIVILEGES.DASHBOARD_SUMMARY),
    [checkPermission],
  );

  const dashboardAttendanceView_P = useMemo(
    () => checkPermission(PRIVILEGES.DASHBOARD_ATTENDANCE),
    [checkPermission],
  );

  const dashboardPerformaceView_P = useMemo(
    () => checkPermission(PRIVILEGES.DASHBOARD_PERFORMANCE),
    [checkPermission],
  );
  // ####### E N D   :  P E R M I S S I O N

  return (
    <Box pad={mobileView ? '15px' : '30px 36px'}>
      <Tabs padContent="35px 0 0 0">
        {dashboardSummaryView_P ? (
          <Box label="School Summary" persist={false}>
            <SchoolSummary />
          </Box>
        ) : (
          <></>
        )}
        {dashboardAttendanceView_P ? (
          <Box label="Attendance Analytics" persist={false}>
            <AttendanceAnalytics />
          </Box>
        ) : (
          <></>
        )}
        {dashboardPerformaceView_P ? (
          <Box label="Performance Analytics" persist={false}>
            <PerformanceAnalysis />
          </Box>
        ) : (
          <></>
        )}
      </Tabs>
    </Box>
  );
};

export default AdminDashboard;
