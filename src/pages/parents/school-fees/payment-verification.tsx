import { Box, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect } from 'react';
import { connect, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { verifyPaymentStart, verifyPaymentSuccess } from 'redux/invoice/actions';
import { selectIsLoading, selectPaymentStatus } from 'redux/invoice/selectors';
import { createStructuredSelector } from 'reselect';

import httpClient from '../../../utils/http-client';
import { handleError } from '../../../utils/utils';
import useIsDirectPayCheck from '../hooks/useIsDirectPayCheck';

const PaymentVerification = () => {
  const history = useNavigate();
  const { id: uuid } = useParams();
  const dispatch = useDispatch();

  const { isDirectPay } = useIsDirectPayCheck();

  useEffect(() => {
    const verifyStudentPayment = async (id) => {
      try {
        const { data } = await httpClient.get(`/payments/verify/${id}`);
        dispatch(verifyPaymentSuccess(data[0].payment_status));
        if (data[0].payment_status.toLowerCase() === 'failed') {
          const url = isDirectPay ? '/direct-payment-fail' : '/payment-fail';
          history(url);
        } else if (data[0].payment_status.toLowerCase() === 'successful') {
          const url = isDirectPay ? '/direct-payment-success' : '/payment-success';
          history(url);
        } else if (data[0].payment_status.toLowerCase() === 'pending') {
          const url = isDirectPay ? '/direct-payment-pending' : '/payment-pending';
          history(url);
        } else {
          const url = isDirectPay ? '/direct-payment-fail' : '/payment-fail';
          history(url);
        }
      } catch (error) {
        const obj = {
          code: 404,
          message: 'Transaction failed. Payment was cancelled.',
        };
        handleError(error, obj);
        const url = isDirectPay ? '/direct-payment-fail' : '/payment-fail';
        history(url);
      }
    };

    verifyStudentPayment(uuid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, dispatch, uuid]);

  return (
    <Box pad="30px 36px">
      <Box width="40%" align="center" margin="8% auto">
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
        <Spacer space="20px" />
        <Text block size="30px" color="#373737">
          {' '}
          Verifying Payment{' '}
        </Text>
      </Box>
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  paymentStatus: selectPaymentStatus,
  loading: selectIsLoading,
});

const mapDispatchToProps = (dispatch) => ({
  verifyPayment: (data) => dispatch(verifyPaymentStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(PaymentVerification);
