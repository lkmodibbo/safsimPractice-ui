import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { useMutateRequest } from 'api/useMutation/useMutation';
import Currency from 'components/Currency';
import StripeComponent from 'components/StripeComponent/StripeComponent';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { InitiatePaymentResponse, SchoolFeesPaymentsRestControllerService } from 'generated';
import useIsDirectPayCheck from 'pages/parents/hooks/useIsDirectPayCheck';
import { lighten } from 'polished';
import { useCallback, useEffect, useState } from 'react';
import { usePaystackPayment } from 'react-paystack';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import { school_id } from 'utils/constants';
import publicKey from 'utils/paymentKey';
import redirect_url from 'utils/paymentRedirectUrl';
import { FIX_ANY, MonthType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

export const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

type MakePaymentProps = {
  close: () => void;
  open: boolean;
  amount: number;
  session_id: string;
  term_id: string;
  student_id: string;
  isLoading: boolean;
  makePayment: (data: FIX_ANY) => void;
  email: FIX_ANY;
  payment_method: string;
  total: number;
  serviceCharge: number;
  month?: MonthType;
  year?: number;
};

const MakePaymentModal = ({
  close,
  open,
  amount,
  session_id,
  term_id,
  student_id,
  isLoading,
  makePayment,
  email,
  payment_method,
  total,
  serviceCharge,
  month,
  year,
}: MakePaymentProps) => {
  const currentUser = useSelector(selectCurrentUser);
  const history = useNavigate();

  const configObj = {
    reference: new Date().getTime().toString(),
    email: currentUser?.email,
    amount: parseInt(`${amount}`) * 100,
    publicKey,
    transaction_charge: serviceCharge * 100,
    clientSecret: '',
    redirectUrl: '',
  };

  const { isDirectPay } = useIsDirectPayCheck();
  const [config, setConfig] = useState(configObj);
  const url = isDirectPay ? '/direct-payment-verification' : '/payment-verification';

  const onSuccess = useCallback(() => {
    history(`${url}/${config.reference}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, history]);

  const [startPayment, setStartPayment] = useState(false);

  const onClose = useCallback(() => {
    setStartPayment(false);
    history(`${url}/${config.reference}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, config]);

  useEffect(() => {
    setConfig((prev) => ({
      ...prev,
      amount: parseInt(`${amount}`) * 100,
    }));
  }, [amount]);

  const callback = ({ reference, amount, split_code, client_secret }) => {
    const obj = {
      ...config,
      reference,
      amount,
      split_code,
      client_secret,
    };
    setConfig(obj);
    setStartPayment(true);
  };

  const initializePayment = usePaystackPayment(config);

  useEffect(() => {
    if (startPayment) {
      initializePayment(onSuccess, onClose);
      close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startPayment]);

  const { API_BASE_URL } = redirect_url;

  const callbackUrl = isDirectPay
    ? `${API_BASE_URL}/direct-payment-verification`
    : `${API_BASE_URL}/payment-verification`;

  const handler = useMutateRequest({
    service: SchoolFeesPaymentsRestControllerService.initOnlinePaymentUsingPost,
    tag: '',
  });

  const isTermly = useIsTermlySetup();

  const payload: any = {
    amount: amount,
    student_id,
    term_id: isTermly ? term_id : undefined,
    month: isTermly ? undefined : month,
    year: isTermly ? undefined : year,
    email,
    redirect_url: callbackUrl,
    payment_method: payment_method.toUpperCase(),
    callback,
    web: true,
    latest_version: true,
    payment_channel: window?.innerWidth > 600 ? 'WEB_DESKTOP' : 'WEB_MOBILE',
  };

  if (isDirectPay) {
    payload.parent_id = currentUser?.parent_id;
  }

  const width = useBreakpointValue({ base: '90%', md: '45vw' });
  const currency = useCurrency();

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <Text size="16px">Proceed To Payment</Text>
        </Box>
        <Box pad="20px 30px 20px 30px" align="center">
          <Grid default="max-content auto" alignItem="center">
            <Text size={Theme.H3} color={Theme.PrimaryGreen}>
              <i className="saf-flag"></i>
            </Text>
            <Text>
              You are about to make a payment of{' '}
              <Text bold>
                <Currency amount={total} />
              </Text>{' '}
              for this invoice. Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>

        {currency === 'AUD' || currency === 'USD' || currency === 'GBP' ? (
          <Box
            margin="10px 20px"
            pad="20px"
            style={{
              background: lighten(0.2, Theme.PrimaryBlue),
              border: `0.5px solid ${lighten(0.05, Theme.PrimaryBlue)}`,
              borderRadius: Theme.PrimaryRadius,
            }}
          >
            <Text block>
              Please note that by completing this payment, you are also opting for automated
              recurring payments. Your payment information will be securely saved and you'll be
              automatically deducted for subsequent billing cycles.
            </Text>
          </Box>
        ) : null}

        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            {currency === 'AUD' || currency === 'USD' || currency === 'GBP' ? (
              <StripeComponent
                buttonText="Yes, proceed"
                loading={handler.loading}
                onInitPayment={(callback) =>
                  handler.trigger(
                    {
                      xTenantId: school_id,
                      request: {
                        amount: amount,
                        // term_id: isTermly ? term_id : undefined,
                        term_id,
                        month: isTermly ? undefined : month,
                        year: isTermly ? undefined : year,
                        currency,
                        student_id,
                        email,
                        redirect_url: callbackUrl,
                        payment_method: payment_method.toUpperCase() as any,
                        web: true,
                        latest_version: true,
                        parent_id: currentUser?.parent_id,
                        payment_channel: window?.innerWidth > 600 ? 'WEB_DESKTOP' : 'WEB_MOBILE',
                      },
                    },
                    {
                      onSuccess: (data: InitiatePaymentResponse) =>
                        callback({
                          clientSecret: data.client_secret || '',
                          redirectUrl: `${callbackUrl}/${data.data?.safsims_transaction_ref}` || '',
                          connectId: data?.connect_id || '',
                        }),
                    },
                  )
                }
              />
            ) : (
              <Button
                progress={isLoading}
                color={Theme.PrimaryGreen}
                onClick={() => makePayment(payload)}
              >
                Yes, Proceed
              </Button>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default MakePaymentModal;
