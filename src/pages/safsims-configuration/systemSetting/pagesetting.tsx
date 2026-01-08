import {
  Box,
  Button,
  Checkbox,
  Grid,
  Input,
  Notify,
  SideSheet,
  Spacer,
  Switch,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { UpdateFeesConfigRequest } from 'generated';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSchoolFeesConfigStart } from 'redux/configuration/actions';
import { selectSchoolFeesConfig } from 'redux/configuration/selector';
import { useSchoolFeesConfig } from './hooks/useSchoolFeesConfiguration';

type Props = {
  open: boolean;
  onclose: () => void;
};

const PageSettingsModal = ({ open, onclose }: Props) => {
  const schoolFeesConfig = useSelector(selectSchoolFeesConfig);
  const dispatch = useDispatch();
  const schoolCurrency = useCurrency();
  const isTermly = useIsTermlySetup();

  const { loadingUpdate, saveSchoolFeesConfig } = useSchoolFeesConfig();
  const [updateLock, setUpdateLock] = useState(false);

  const [chargeBearer, setChargeBearer] = useState<'PAYER' | 'SCHOOL'>(
    schoolFeesConfig?.payment_provider_charge_bearer,
  );
  const [enablePartPayment, setEnablePartPayment] = useState(schoolFeesConfig?.enable_part_payment);
  const [enableManualPayment, setEnableManualPayment] = useState(
    schoolFeesConfig?.enable_manual_payment,
  );
  const [enableMinimumPayment, setEnableMinimumPayment] = useState(
    schoolFeesConfig?.enable_minimum_part_payment,
  );
  const [enableRecurringPayment, setEnableRecurringPayment] = useState(
    schoolFeesConfig?.enable_recurring_payment,
  );
  const [minimumPartPayment, setMinimumPartPayment] = useState<number>(
    schoolFeesConfig?.minimum_part_payment_percentage,
  );

  // Force disable part payment when flexisaf has a charge
  useEffect(() => {
    if (schoolFeesConfig?.flexisaf_amount > 0) {
      setUpdateLock(true);
      setEnablePartPayment(false);
      setEnableManualPayment(false);
      setEnableMinimumPayment(false);
      setEnableRecurringPayment(false);
    }
  }, [open, schoolFeesConfig?.flexisaf_amount, setUpdateLock]);

  const onSubmit = async () => {
    const payload: UpdateFeesConfigRequest = {
      charge_bearer: chargeBearer,
      enable_manual_payment: enableManualPayment,
      enable_minimum_part_payment: enableMinimumPayment,
      enable_part_payment: enablePartPayment,
      minimum_part_payment_percentage: Number(minimumPartPayment) ?? 0,
      enable_recurring_payment: enableRecurringPayment,
    };
    if (payload?.minimum_part_payment_percentage < 1) {
      return Notify('Minimum part payment percentage must be greater than zero (0)', {
        status: 'info',
        position: 'top-right',
      });
    }

    const { success } = await saveSchoolFeesConfig(payload);
    if (success) {
      dispatch(fetchSchoolFeesConfigStart());
      onclose();
    }
  };

  const handleMinimumValue = (e) => {
    e?.stopPropagation();
    const value = e?.target?.value;

    if (value > 100) {
      setMinimumPartPayment(100);
    }

    if (value === '') {
      setMinimumPartPayment(value);
    }

    if (value > 0 && value < 101) {
      setMinimumPartPayment(value);
    }
  };

  return (
    <SideSheet open={open} onClose={onclose} width="700px" style={{ position: 'relative' }}>
      <Box pad="24px">
        <Text block bold size={Theme.H6} style={{ fontSize: '700' }}>
          Page Settings
        </Text>
        <Spacer space={40} />
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryFadedBlue}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text size="14px" block style={{ fontWeight: '600' }}>
                    Enable part payment
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">
                    This controls if parent will be able to make part payment for school fees using
                    the online portal
                  </Text>
                </Box>
              </>
            }
            elevate="high"
            checked={enablePartPayment}
            onClick={updateLock ? () => {} : () => setEnablePartPayment(!enablePartPayment)}
            disabled={updateLock}
          />
        </Box>
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryFadedBlue}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text size="14px" block style={{ fontWeight: '600' }}>
                    Enable minimum part payment
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">
                    The minimum percentage a parent can pay when making part payment for school fees
                    using the online portal
                  </Text>
                </Box>
              </>
            }
            elevate="high"
            checked={!enablePartPayment ? false : enableMinimumPayment}
            onClick={
              !enablePartPayment || updateLock
                ? () => {}
                : () => setEnableMinimumPayment(!enableMinimumPayment)
            }
            disabled={!enablePartPayment || updateLock}
          />

          <Box
            display="flex"
            pad="15px 0 0 50px"
            margin="15px 0 0"
            style={{
              borderTop: `1px solid ${Theme.PrimaryFadedBlue}`,
              alignItems: 'center',
            }}
          >
            <Text>
              {' '}
              Enter part minimum percentage:{' '}
              <Input
                value={minimumPartPayment}
                width="120px"
                height="32px"
                iconLeft="saf-percentage-square"
                type="number"
                onChange={
                  !enablePartPayment || updateLock ? () => {} : (e) => handleMinimumValue(e)
                }
                disabled={!enablePartPayment || updateLock}
              />{' '}
            </Text>
          </Box>
        </Box>
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryFadedBlue}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text size="14px" block style={{ fontWeight: '600' }}>
                    Enable manual payment
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">
                    Control if school fees admin can accept evidence of manual payment
                  </Text>
                </Box>
              </>
            }
            elevate="high"
            checked={enableManualPayment}
            onClick={updateLock ? () => {} : () => setEnableManualPayment(!enableManualPayment)}
            disabled={updateLock}
          />
        </Box>
        {!isTermly &&
        (schoolCurrency === 'USD' || schoolCurrency === 'AUD' || schoolCurrency === 'GBP') ? (
          <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryFadedBlue}` }}>
            <Switch
              size={10}
              label={
                <>
                  <Box>
                    <Text size="14px" block style={{ fontWeight: '600' }}>
                      Enable Recurring payment
                    </Text>
                  </Box>
                  <Spacer />
                  <Box>
                    <Text size=".75rem">
                      Control if school fees would be a automatically debited on recurring
                      transctions.
                    </Text>
                  </Box>
                </>
              }
              elevate="high"
              checked={enableRecurringPayment}
              onClick={
                updateLock ? () => {} : () => setEnableRecurringPayment(!enableRecurringPayment)
              }
              disabled={updateLock}
            />
          </Box>
        ) : null}
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryFadedBlue}` }}>
          <Box display="flex" style={{ alignItems: 'center' }}>
            <Box margin="0 18px 0 0">
              <Text size={Theme.H4}>
                {' '}
                <span className="saf-setting-4" />{' '}
              </Text>
            </Box>
            <Box>
              <Text size="14px" block style={{ fontWeight: '600' }}>
                Who bears transaction charge
              </Text>
              <Spacer space={5} />
              <Text>The user that will carry the payment get-way transaction charge</Text>
            </Box>
          </Box>
          <Box display="flex" pad="15px 0 0 50px">
            <Checkbox
              onClick={() => setChargeBearer('PAYER')}
              checked={chargeBearer === 'PAYER'}
              label="Parents"
              elevate="high"
            />
            <Checkbox
              onClick={() => setChargeBearer('SCHOOL')}
              checked={chargeBearer === 'SCHOOL'}
              label="School"
              elevate="high"
            />
          </Box>
        </Box>

        <Box pad="20px 24px" width="100%" style={{ position: 'fixed', bottom: '0', left: '0' }}>
          <Grid default="max-content max-content">
            <Button disabled={loadingUpdate} loading={loadingUpdate} onClick={() => onSubmit()}>
              {' '}
              Save & Apply{' '}
            </Button>
            <Button
              onClick={onclose}
              pale
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
            >
              {' '}
              Cancel{' '}
            </Button>
          </Grid>
        </Box>
      </Box>
    </SideSheet>
  );
};

export default PageSettingsModal;
