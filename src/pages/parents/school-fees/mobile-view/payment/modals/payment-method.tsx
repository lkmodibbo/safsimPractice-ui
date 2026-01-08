import { Box, Button, CardSelector, Grid, Input, SideSheet, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { ComplianceInfo } from 'pages/safsims-configuration/tabs/complianceModal';
import { useSelector } from 'react-redux';
import { selectSchoolFeesConfig, selectSchoolInfo } from 'redux/configuration/selector';
import { paymentOptions } from 'utils/utils';

interface IProps {
  open: boolean;
  close: () => void;
  charges: number;
  total: number;
  paymentAmount: number;
  handleAmount: (e: any) => void;
  setPaymentMethod: (e: string) => void;
  onStartPayment: () => void;
  checkout: any;
}

const PaymentMethod = ({
  open,
  close,
  charges,
  total,
  paymentAmount,
  handleAmount,
  setPaymentMethod,
  onStartPayment,
  checkout,
}: IProps) => {
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = basic_school_information_dto?.currency ?? 'NGN';
  const schoolFeesConfig = useSelector(selectSchoolFeesConfig);

  const isGreaterThanCheckout = paymentAmount > (checkout?.total_balance || 0);
  const minValue =
    schoolFeesConfig?.enable_minimum_part_payment && checkout?.total_balance
      ? schoolFeesConfig?.minimum_part_payment_percentage * checkout?.total_balance * 0.01
      : 0;
  const isLessThanMinimum = paymentAmount < minValue;

  return (
    <SideSheet bottom open={open} onClose={close} height="85vh">
      <Box pad="20px">
        <Text bold size="16px">
          Payment Method
        </Text>
      </Box>
      <Box
        pad="20px"
        style={{
          borderBottom: '1px solid #d1d1d1',
        }}
      >
        <Input
          placeholder="Enter Amount"
          currency="NGN"
          type="currency"
          value={paymentAmount}
          onChange={(e) => handleAmount(e)}
          style={{ width: '100%' }}
          error={isLessThanMinimum ? 'Amount must be greater than the minimum amount.' : null}
          disabled={!schoolFeesConfig?.enable_part_payment}
        />
        {schoolFeesConfig?.enable_part_payment && (
          <Box pad="2.5px 0">
            <Text block size="10px" style={{ textAlign: 'right' }}>
              Minimum: <Currency amount={minValue} />
            </Text>
          </Box>
        )}
      </Box>

      <Box
        pad="20px"
        style={{
          borderBottom: '1px solid #d1d1d1',
        }}
      >
        <Box align="right">
          <Text block uppercase size="10px" color={Theme.PrimaryGrey}>
            Transaction charge
          </Text>
          <Text size="16px" color={Theme.PrimaryYellow}>
            <Currency amount={charges} />
          </Text>
        </Box>
      </Box>
      <Box
        pad="20px"
        style={{
          borderBottom: '1px solid #d1d1d1',
        }}
      >
        <Box align="right">
          <Text block uppercase size="10px" color={Theme.PrimaryGrey}>
            Total Amount
          </Text>
          <Text bold size="18px" color={Theme.PrimaryColor}>
            <Currency amount={total} />
          </Text>
        </Box>
      </Box>
      <Box pad="20px">
        <Grid default="1fr 1fr" sm="1fr">
          {paymentOptions?.map((elem, index) => {
            if (!elem.currency?.includes(currency)) {
              return null;
            }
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
      </Box>
      <Box pad="10px 20px">
        {!basic_school_information_dto?.kyc_completed && currency === 'NGN' ? (
          <ComplianceInfo />
        ) : (
          <Button
            disabled={
              parseInt(`${paymentAmount}`) === 0 || isGreaterThanCheckout || isLessThanMinimum
            }
            onClick={() => onStartPayment()}
            style={{ width: '100%' }}
          >
            Make payments
          </Button>
        )}
      </Box>
    </SideSheet>
  );
};

export default PaymentMethod;
