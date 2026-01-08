import { Box, PageTitle, Spacer, Tabs, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { select_safsims_advance_payment_config } from 'redux/privileges/selectors';
import PageSettingsModal from './pagesetting';
import PaymentSettings from './tabs/paymentSettings';

const SystemSettings = () => {
  const [pageSettingsModal, setPageSettingsModal] = useState<boolean>(false);
  const isAdvancePaymentConfig = useSelector(select_safsims_advance_payment_config);
  const closeModal = () => {
    setPageSettingsModal(false);
  };
  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Payment Setup </Text>
        {isAdvancePaymentConfig && (
          <span
            style={{ cursor: 'pointer', marginLeft: '10px' }}
            onClick={() => setPageSettingsModal(!pageSettingsModal)}
          >
            <Text size={Theme.H6} color={Theme.PrimaryGrey}>
              <i className="saf-setting-2" />
            </Text>
          </span>
        )}
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/configurations`, text: 'Configurations' }]}
        last={`Payment settings`}
      />
      <Spacer space={30} />

      <Tabs padContent="20px 0" bgColor={Theme.PrimaryWhite}>
        <div
          // @ts-ignore
          label="Payment settings"
          persist={false}
        >
          <PaymentSettings />
        </div>
      </Tabs>

      <PageSettingsModal open={pageSettingsModal} onclose={closeModal} />
    </Box>
  );
};

export default SystemSettings;
