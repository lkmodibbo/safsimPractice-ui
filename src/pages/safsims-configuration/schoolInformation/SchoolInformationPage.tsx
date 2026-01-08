import { Box, PageTitle, Tabs, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import SchoolInfo, {
  NameOrderConfig,
  ParentResultViewConfig,
  TermlyScoreConfig,
} from '../tabs/school-info';

const SchoolInformationPage = () => {
  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  const { groupedTermsBySessions } = useGroupTermsBySessions({});

  return (
    <div>
      <PageTitle>
        {' '}
        <Text size={Theme.H6}>School Information</Text>
      </PageTitle>
      <Box pad={padding}>
        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Configurations' }]}
          last={`School Information`}
        />
      </Box>
      <Box pad="0 36px">
        <Tabs padContent="0 0" style={{ position: 'relative' }}>
          <Box label="School Information" persist={false}>
            <SchoolInfo />
          </Box>
          <Box label="System Preference" persist={false}>
            <NameOrderConfig />
            <TermlyScoreConfig groupedTermsBySessions={groupedTermsBySessions} />
            <ParentResultViewConfig groupedTermsBySessions={groupedTermsBySessions} />
          </Box>
        </Tabs>
      </Box>
    </div>
  );
};

export default SchoolInformationPage;
