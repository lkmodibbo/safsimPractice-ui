import { Box, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { createForm } from 'rc-form';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import Fees from '../tabs/fees';

const SchoolInvoice = ({ form }) => {
  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });
  return (
    <Box pad={padding}>
      <PageTitle>
        {' '}
        <Text bold title="School Fees" size={Theme.H6}>
          School Fees
        </Text>{' '}
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/configurations`, text: 'Configurations' }]}
        last={`Fees Configuration`}
      />
      <Spacer space={30} />
      <Fees form={form} />
    </Box>
  );
};

export default createForm()(SchoolInvoice);
