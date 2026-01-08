import {
  Box,
  Button,
  CardSelector,
  Grid,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  Notify,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';

import { Theme } from 'config/theme';
import { StudentDto } from 'generated';
import useCheckoutDetailsGet from 'pages/parents/hooks/useCheckoutDetailsGet';
import MakePaymentModal from 'pages/parents/school-fees/modals/makePaymentModal';
import { ComplianceInfo } from 'pages/safsims-configuration/tabs/complianceModal';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectButtonLoading,
  selectSchoolFeesConfig,
  selectSchoolInfo,
} from 'redux/configuration/selector';
import { makePaymentStart } from 'redux/invoice/actions';
import { setActiveChildPayment } from 'redux/users/actions';
import { selectCurrentUser } from 'redux/users/selectors';
import { calcStripeFee } from 'utils/stripeKey';
import { MonthType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder, paymentOptions } from 'utils/utils';

type InitiatePaymentProps = {
  open: boolean;
  onClose: () => void;
  studentInfo: StudentDto;
  termId?: string;
  sessionId?: string;
  month?: MonthType;
  year?: number;
};

const InitiatePayment = ({
  open,
  onClose,
  studentInfo,
  termId,
  sessionId,
  month,
  year,
}: InitiatePaymentProps) => {
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = basic_school_information_dto?.currency ?? 'NGN';
  const schoolFeesConfig = useSelector(selectSchoolFeesConfig);
  const buttonLoading = useSelector(selectButtonLoading);

  const currentUser = useSelector(selectCurrentUser);

  const dispatch = useDispatch();

  const handleActiveChildPayment = (data) => dispatch(setActiveChildPayment(data));
  const initiatePayment = (data) => dispatch(makePaymentStart(data));

  const width = useBreakpointValue({ base: '90%', md: '50%', lg: '40%' });

  const [openPaymentModal, setOpenPaymentModal] = useState(false);

  const [payment_method, setPaymentMethod] = useState('');

  const { checkout, loadingCheckout, refetchCheckout } = useCheckoutDetailsGet({
    studentId: studentInfo?.id,
    termId: termId,
    month: month,
    year: year ?? undefined,
  });

  const [paymentAmount, setPaymentAmount] = useState(checkout?.total_balance || 0);
  useEffect(() => {
    setPaymentAmount(
      checkout?.total_balance && checkout?.total_balance > 0 ? checkout?.total_balance : 0,
    );
  }, [checkout]);

  let providerCharges = checkout?.payment_provider_charges?.find(
    (item) => item?.payment_method?.toUpperCase() === payment_method?.toUpperCase(),
  );

  // TODO: MOVE STRIPE TRANSACTION CALC TO API
  if (payment_method?.toUpperCase() === 'STRIPE') {
    providerCharges = {
      other_charges: 0,
      payment_method: 'STRIPE',
      payment_provider_charge: calcStripeFee(paymentAmount || 0, currency).fee,
    };
  }

  const serviceCharge =
    schoolFeesConfig?.payment_provider_charge_bearer === 'SCHOOL'
      ? 0
      : (providerCharges?.payment_provider_charge ?? 0) + (providerCharges?.other_charges ?? 0);

  const total = Number(((paymentAmount || 0) * 100).toFixed(0)) / 100 + serviceCharge;

  const allowedPaymentGateway = paymentOptions.filter((elem) => elem.currency?.includes(currency));

  const isGreaterThanCheckout = paymentAmount > (checkout?.total_balance || 0);
  const minValue =
    schoolFeesConfig?.enable_minimum_part_payment && checkout?.total_balance
      ? schoolFeesConfig?.minimum_part_payment_percentage * checkout?.total_balance * 0.01
      : 0;
  const isLessThanMinimum = paymentAmount < minValue;

  const startPayment = () => {
    if (!payment_method) {
      Notify('Please select a valid payment method.', { status: 'error' });
    } else if (checkout?.compulsory_items?.length || checkout?.optional_items?.length) {
      if ((paymentAmount >= 500 || currency !== 'NGN') && paymentAmount >= 0) {
        setOpenPaymentModal(true);
      } else if (paymentAmount >= 0 && paymentAmount < 500) {
        Notify('Payment amount cannot be less than ₦500.', { status: 'error' });
      } else {
        Notify('Please enter a valid amount.', { status: 'error' });
      }
    } else {
      Notify('There is no item in this invoice.', { status: 'error' });
    }
  };

  return (
    <Modal open={open} onClose={onClose} center>
      <ModalBody width={width} style={{ zIndex: 1000 }}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="10px 30px">
          <h1>Initiate Payment</h1>
        </Box>
        {loadingCheckout ? (
          <Box display="flex" pad="10px 20px">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <Box pad="10px 20px">
            <Text>
              You are about to make a payment of <Currency amount={total} /> for{' '}
              <b>{studentInfo?.id ? nameOrder({ data: studentInfo }) : ''} </b>
            </Text>
            <div style={{ padding: '20px' }}>
              <Text color={Theme.PrimaryGrey}> Select payment method </Text>
              <Spacer space={30} />
              <Grid
                default={allowedPaymentGateway?.length > 1 ? '1fr 1fr' : '1fr'}
                tablet={allowedPaymentGateway?.length > 1 ? '1fr 1fr' : '1fr'}
                sm="1fr"
              >
                {allowedPaymentGateway?.map((elem, index) => {
                  return (
                    <CardSelector
                      key={index}
                      name="select"
                      value={elem?.name}
                      view="label"
                      label={<img src={elem.logo} />}
                      type="radio"
                      description="Online Payment"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPaymentMethod(elem?.name);
                        }
                      }}
                    />
                  );
                })}
              </Grid>
              <Spacer space={30} />
              {!basic_school_information_dto?.kyc_completed && currency === 'NGN' ? (
                <ComplianceInfo />
              ) : (
                <Button
                  progress={buttonLoading}
                  disabled={
                    parseInt(`${paymentAmount}`) === 0 || isGreaterThanCheckout || isLessThanMinimum
                  }
                  height={40}
                  style={{ width: '100%' }}
                  onClick={() => {
                    handleActiveChildPayment({
                      ...studentInfo,
                      paymentAmount,
                      isBulk: false,
                    });
                    startPayment();
                  }}
                >
                  Make Payment
                </Button>
              )}
            </div>
          </Box>
        )}
      </ModalBody>

      {openPaymentModal && studentInfo?.id && termId && sessionId ? (
        <MakePaymentModal
          open={openPaymentModal}
          amount={paymentAmount}
          student_id={studentInfo?.id}
          session_id={sessionId}
          term_id={termId}
          makePayment={initiatePayment}
          close={() => {
            setOpenPaymentModal(false);
            onClose();
          }}
          isLoading={buttonLoading}
          email={currentUser?.email}
          payment_method={payment_method}
          total={total}
          serviceCharge={serviceCharge}
          month={month as MonthType}
          year={year ?? undefined}
        />
      ) : null}
    </Modal>
  );
};

export default InitiatePayment;
