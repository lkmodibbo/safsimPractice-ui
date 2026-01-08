import { Box, Tabs } from '@flexisaf/flexibull2';
import useSchoolType from 'general-hooks/useSchoolType';
import AcademicProfileReport from './AcademicProfileReport';
import AdminMonthlyReport from './AdminMonthlyReport';
import ClassOverViewReport from './ClassOverviewReport';
import StudentProgress from './StudentProgress';

const PerformanceReport = () => {
  const { isProjection, isAcademicProfileActive } = useSchoolType();
  return (
    <div>
      <Box pad="20px">
        <Tabs
          mode="segmented"
          highlightColor={'#000000'}
          color={'#000000'}
          labelColor={'#000000'}
          padContent="10px 0"
        >
          {isProjection && (
            <Box
              label="Class Overview"
              persist={false}
              // iconRight={<i className="saf-calendar-1" style={{ fontSize: '16px' }} />}
            >
              <ClassOverViewReport />
            </Box>
          )}
          {isProjection && (
            <Box
              label="Student Progress"
              persist={false}
              // iconRight={<i className="saf-calendar-1" style={{ fontSize: '16px' }} />}
            >
              <StudentProgress />
            </Box>
          )}
          {isProjection && (
            <Box
              label="Monthly Report"
              persist={false}
              // iconRight={<i className="saf-calendar-1" style={{ fontSize: '16px' }} />}
            >
              <AdminMonthlyReport />
            </Box>
          )}
          {isAcademicProfileActive && (
            <Box
              label="Academic Profile"
              persist={false}
              // iconRight={<i className="saf-personalcard" style={{ fontSize: '16px' }} />}
            >
              <AcademicProfileReport />
            </Box>
          )}
        </Tabs>
      </Box>
    </div>
  );
};

export default PerformanceReport;
