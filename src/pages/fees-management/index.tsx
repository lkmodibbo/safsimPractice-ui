import { Box, PageTitle, Tabs, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useActiveTab from 'general-hooks/useActiveTab';
import useCurrency from 'general-hooks/useCurrency';
import usePermissions from 'general-hooks/usePermissions';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import useTagManager from 'general-hooks/useTagManager';
import PaystackPayout from 'pages/paystackPayout';
import { useEffect, useMemo } from 'react';
import { connect, useSelector } from 'react-redux';
import { select_safsims_fees_view, select_school_director } from 'redux/privileges/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import { PRIVILEGES } from 'utils/privileges';
import ApprovBankPayment from './tabs/bank-payment-upload';
import Dashboard from './tabs/dashboard';
import StudentList from './tabs/student-list';
import TransactionLog from './tabs/transaction-log';

type FeesProp = {
  feesView: boolean;
};

const Fees = ({ feesView }: FeesProp) => {
  const { activeTab, reloadTabs } = useActiveTab();
  const { submitPushEvent } = useTagManager();

  const isDirector = useSelector(select_school_director);
  const currentUser = useSelector(selectCurrentUser);
  const { schoolInfo, loadingSchoolInfo } = useSchoolInfoGet();
  const info = schoolInfo?.basic_school_information_dto;
  useEffect(() => {
    if (isDirector && currentUser?.id && info?.school_id) {
      submitPushEvent('directorDashboardView', 'DIRECTOR');
    }
  }, [isDirector, currentUser, info, submitPushEvent]);

  // ###### S T A R T   :   P E R M I S S I O N
  const { checkPermission } = usePermissions();
  const feeTransactionLogView_P = useMemo(
    () => checkPermission(PRIVILEGES.FEES_TRANSACTION_LOG_VIEW),
    [checkPermission],
  );
  const feeDashboardView_P = useMemo(
    () => checkPermission(PRIVILEGES.DASHBOARD_FEES),
    [checkPermission],
  );
  const feeView_P = useMemo(() => checkPermission(PRIVILEGES.FEES_VIEW), [checkPermission]);

  const currency = useCurrency();

  const isPaystackPayment = currency === 'NGN' || currency === 'PES';

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text bold title="Fees" size={Theme.H6}>
          Fees
        </Text>
      </PageTitle>
      {!reloadTabs && (
        <Tabs activeTab={activeTab} padContent="35px 0 0 0">
          {feeDashboardView_P ? (
            <Box label="Dashboard" persist={false}>
              <Dashboard />
            </Box>
          ) : null}
          {feeView_P ? (
            <Box label="Student List" persist={false}>
              <StudentList />
            </Box>
          ) : null}
          {feeTransactionLogView_P ? (
            <Box label="Transaction Log" persist={false}>
              <TransactionLog />
            </Box>
          ) : null}
          {/* TODO */}
          <Box label="Offline Payment Approval" persist={false}>
            <ApprovBankPayment />
          </Box>
          {feeView_P && isPaystackPayment ? (
            <Box label="Paystack Payout" persist={false}>
              <PaystackPayout />
            </Box>
          ) : null}
        </Tabs>
      )}
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  feesView: select_safsims_fees_view,
});

const mapDispatchToProps = (dispatch) => ({});

export default connect(mapStateToProps, mapDispatchToProps)(Fees);
