import { Box, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import ClassLevel from '../tabs/class-level';

const Levels = () => {
  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text bold title="Class Level" size={Theme.H6}>
          Class Level
        </Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/configurations`, text: 'Configurations' }]}
        last={`Class Level`}
      />
      <Spacer space={30} />
      <ClassLevel />
    </Box>
  );
};

export default Levels;
