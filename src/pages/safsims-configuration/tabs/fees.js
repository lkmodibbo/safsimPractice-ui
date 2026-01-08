import { Box, PageTitle, Spacer, Tabs, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { useMemo } from 'react';
import { connect } from 'react-redux';
import { select_safsims_fees_invoice_template_view } from 'redux/privileges/selectors';
import { createStructuredSelector } from 'reselect';
import { PRIVILEGES } from 'utils/privileges';
import { getUrlParam } from 'utils/utils';
import Collectibles from './fees-tabs/collectibles';
import InvoiceTemplate from './fees-tabs/invoice-templete';
import PayableItems from './fees-tabs/payable-items';

const Fees = ({ viewTemplate }) => {
  const feesActiveTab = getUrlParam('activeTab');

  const { checkPermission } = usePermissions();

  const invoiceTemplateView1_P = useMemo(
    () => checkPermission(PRIVILEGES.INVOICE_TEMPLATE_VIEW),
    [checkPermission],
  );
  const invoiceTemplateView2_P = useMemo(
    () => checkPermission(PRIVILEGES.INVOICE_TEMPLATE_VIEW2),
    [checkPermission],
  );

  return (
    <Box pad="30px 36px">
      <PageTitle>
        {' '}
        <Text size={Theme.H6}>School Fees</Text>{' '}
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/configurations`, text: 'Configurations' }]}
        last={`School Fees`}
      />
      <Spacer space={30} />
      <Box padContent="35px 0 0 0" bgColor={Theme.PrimaryWhite}>
        <Tabs activeTab={feesActiveTab ? parseInt(feesActiveTab) : 0}>
          {invoiceTemplateView1_P || invoiceTemplateView2_P ? (
            <div label="Class Invoice" persist={false}>
              <InvoiceTemplate />
            </div>
          ) : null}
          <div label="Item List" persist={false}>
            <PayableItems />
          </div>
          <div label="Collectibles" persist={false}>
            <Collectibles />
          </div>
        </Tabs>
      </Box>
    </Box>
  );
};
const mapStateToProps = createStructuredSelector({
  viewTemplate: select_safsims_fees_invoice_template_view,
});

export default connect(mapStateToProps)(Fees);
