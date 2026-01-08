import { Box, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import ClassArm from '../tabs/class-arm';

const Arms = () => {
  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text bold title="Class Arms" size={Theme.H6}>
          Class Arms
        </Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/configurations`, text: 'Configurations' }]}
        last={`Class Arm`}
      />
      <Spacer space={30} />
      <ClassArm />
    </Box>
  );
};

export default Arms;
