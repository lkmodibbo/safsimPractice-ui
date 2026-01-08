import { Box, PageTitle, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import HolidayEvents from '../notification/tabs/holidays-event';

const SchoolCalendar = () => {
  return (
    <Box pad="0px 36px">
      <PageTitle>
        <Text size={Theme.h6}> School Calendar </Text>
      </PageTitle>

      <HolidayEvents />
    </Box>
  );
};

export default SchoolCalendar;
