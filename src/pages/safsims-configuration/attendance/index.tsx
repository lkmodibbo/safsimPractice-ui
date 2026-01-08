import { Box, Tabs } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import ClassAttendance from './tabs/daysoftheweek';
import LatenessTab from './tabs/latenessTab';

const Attendance = () => {
  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  return (
    <Box pad={padding}>
      <BreadCrumbs
        links={[{ path: `/configurations`, text: 'Configurations' }]}
        last={`Attendance`}
      />
      <Tabs padContent="35px 0 0 0">
        <div
          // @ts-ignore
          label="Lateness & Absent Reasons"
          persist={false}
        >
          <LatenessTab />
        </div>

        <div
          // @ts-ignore
          label="Days of Week"
          persist={false}
        >
          <ClassAttendance />
        </div>
      </Tabs>
    </Box>
  );
};

export default Attendance;
