import { Box, PageTitle, Tabs, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { getUrlParam } from 'utils/utils';
import PayrollItemsList from './entitlement/PayrollItemsList';
import PayrollGroup from './payroll-group/PayrollGroup';

const PayrollConfig = () => {
  const activeTab = getUrlParam('activeTab') || '';

  return (
    <div>
      <Box pad="30px 36px">
        <PageTitle>
          <Text bold title="Payroll Settings" size={Theme.H6}>
            Payroll Settings
          </Text>
        </PageTitle>

        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Configurations' }]}
          last={`Payroll`}
        />

        <Box margin="30px 0 20px">
          <Tabs padContent="30px 0 0 0" activeTab={activeTab ? Number(activeTab) : 0}>
            <Box label="Entitlement" persist={false}>
              <PayrollItemsList type="ENTITLEMENT" />
            </Box>
            <Box label="Deduction" persist={false}>
              <PayrollItemsList type="DEDUCTION" />
            </Box>
            <Box label="Payroll Group" persist={false}>
              <PayrollGroup />
            </Box>
          </Tabs>
        </Box>
      </Box>
    </div>
  );
};

export default PayrollConfig;
