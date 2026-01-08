import {
  Avatar,
  Box,
  Button,
  Datepicker,
  Input,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  RadioButton,
  Text,
} from '@flexisaf/flexibull2';
import ProrateSalaryCalculator from 'assets/proratesalarycalculator.svg';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import {
  CalculateProrateRequest,
  ProrateCalculationResponse,
  StaffPayrollRecordDto,
} from 'generated';
import moment from 'moment';
import { useState } from 'react';
import { handleError } from 'utils/utils';
import useApplyProrateToStaffRecord, {
  ApplyProrateParams,
} from '../hooks/useApplyProrateToStaffRecord';
import useCalculateProrate from '../hooks/useCalculateProrate';

interface IProratedSalaryCalculatorModal {
  close: () => void;
  open: boolean;
  refetch?: any;
  staffDetails?: StaffPayrollRecordDto | undefined;
}

const ProratedSalaryCalculatorModal = ({
  close,
  open,
  refetch,
  staffDetails,
}: IProratedSalaryCalculatorModal) => {
  const [amount, setAmount] = useState(0);

  const [calculationType, setCalculationType] = useState<'DEPARTURE' | 'NEW_HIRE'>('NEW_HIRE');

  const [showCalculations, setShowCalculations] = useState(false);

  const [prorateCalculateResponse, setProrateCalculateResponse] = useState<
    ProrateCalculationResponse | undefined
  >(undefined);

  const [startDate, setStartDate] = useState<string>('');

  const currency = useCurrency();

  const { calculateProrate, loading: calculatingProrate } = useCalculateProrate();

  const prorateCalculateRequest: CalculateProrateRequest = {
    calculation_type: calculationType,
    net_pay: staffDetails?.net_pay as number,
    staff_id: staffDetails?.staff_id as string,
    start_date: startDate,
  };

  const handleCalculate = async () => {
    setShowCalculations(true);
    try {
      if (!prorateCalculateRequest) return;
      const res = await calculateProrate(prorateCalculateRequest);
      if (res?.success) {
        setProrateCalculateResponse(res?.data);
        refetch();
      }
    } catch (error) {
      handleError(error);
    }
  };

  const { applyProrateToStaffRecord, loading: applyingProrateToStaff } =
    useApplyProrateToStaffRecord();

  const applyProrateRequest: ApplyProrateParams = {
    reason: calculationType,
    staffRecordId: staffDetails?.id as string,
    startDate: moment(startDate).format('YYYY-MM-DD'),
  };

  const handleApplyProrateToStaff = async () => {
    try {
      if (!prorateCalculateRequest) return;
      const res = await applyProrateToStaffRecord(applyProrateRequest);
      if (res?.success) {
        setProrateCalculateResponse(res?.data);
        refetch();
        handleClose();
      }
    } catch (error) {
      handleError(error);
    }
  };

  const handleAmount = (e) => {
    let value = e.target.value.replace(/[^0-9.]/g, '');
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }
    if (value.startsWith('00')) {
      value = value.replace(/^0+/, '0');
    } else if (value.startsWith('0') && value[1] !== '.' && value.length > 1) {
      value = value.replace(/^0+/, '');
    }
    e.target.value = value;
    setAmount(value);
  };

  const handleReset = () => {
    setAmount(0);
    setShowCalculations(false);
    setProrateCalculateResponse(undefined);
    setStartDate('');
  };

  const handleClose = () => {
    setAmount(0);
    setShowCalculations(false);
    setProrateCalculateResponse(undefined);
    setStartDate('');
    close();
  };

  const calculationValid =
    calculationType !== null && calculationType !== undefined && startDate !== '';

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="900px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box style={{ display: 'flex', flexDirection: 'column' }}>
            <Box pad="24px" style={{ borderBottom: '1px solid #EDEDED' }}>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Prorated Salary Calculator
              </Text>
            </Box>
            <Box pad="24px" style={{ display: 'flex', alignItems: 'center' }}>
              <Box
                pad="24px"
                style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '450px' }}
              >
                <Box
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px',
                  }}
                >
                  <Box
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <Avatar
                      src={staffDetails?.staff_profile_pic}
                      name={staffDetails?.staff_name || ''}
                      size="40px"
                      round
                    />
                    <Box
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                      }}
                    >
                      <Text
                        style={{
                          width: '200px',
                          fontWeight: '500',
                          color: '#383A3F',
                        }}
                      >
                        {staffDetails?.staff_name}
                        <br />
                      </Text>
                      <Text style={{ color: '#6C6C89' }}>{staffDetails?.staff_id}</Text>
                    </Box>
                  </Box>
                  <Text
                    style={{
                      fontWeight: '600',
                      fontSize: '10px',
                      color: '#383A3F',
                    }}
                  >
                    {`${staffDetails?.staff_role}`.toUpperCase()}
                    <br />
                  </Text>
                </Box>
                <Box style={{ position: 'relative', display: 'inline-block' }}>
                  <Box
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                      zIndex: '200',
                      marginLeft: '10px',
                    }}
                  >
                    <Text>💵</Text>
                    <Text>Net Pay</Text>
                  </Box>
                  <Input
                    label="Amount"
                    currency={currency ?? 'NGN'}
                    type="currency"
                    hideCurrencyLabel
                    value={staffDetails?.net_pay as number}
                    style={{ width: '100%' }}
                  />
                </Box>
                <Box>
                  <Text block bold uppercase size="0.9em">
                    Calculation Type <span style={{ color: Theme.PrimaryRed }}>*</span>{' '}
                  </Text>
                  <RadioButton
                    onClick={() => setCalculationType('NEW_HIRE')}
                    checked={calculationType === 'NEW_HIRE' ? true : false}
                    label="New Hire"
                    elevate="high"
                    name="new hire"
                  />
                  <RadioButton
                    onClick={() => setCalculationType('DEPARTURE')}
                    checked={calculationType === 'DEPARTURE' ? true : false}
                    label="Departure"
                    elevate="high"
                    name="departure"
                  />
                </Box>
                <Box>
                  <Datepicker
                    label={<Text size="10px">Start date</Text>}
                    onChange={(val) => {
                      setStartDate(val);
                    }}
                    required
                    value={startDate}
                    spaceTop="40px"
                    spaceRight
                    spaceBottom
                    style={{ zIndex: '400' }}
                  />
                </Box>
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <Button
                    style={{ width: '80%' }}
                    loading={calculatingProrate}
                    progress={calculatingProrate}
                    onClick={handleCalculate}
                    disabled={!calculationValid}
                  >
                    Calculate
                  </Button>
                  <Button
                    pale
                    style={{ color: '#383A3F', borderColor: '#D8D8E3' }}
                    onClick={handleReset}
                  >
                    Reset
                  </Button>
                </Box>
              </Box>
              <Box style={{ width: '450px' }}>
                {showCalculations ? (
                  calculatingProrate ? (
                    <Box pad="20px" display="flex">
                      <Loader style={{ margin: 'auto' }} />
                    </Box>
                  ) : (
                    <Box style={{ display: 'flex', flexDirection: 'column' }}>
                      <Box style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text style={{ fontWeight: '500', fontSize: '16px' }}>
                          Calculation Results
                        </Text>
                        <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Text>{prorateCalculateResponse?.calculation}</Text>
                          <div
                            style={{
                              width: '4px',
                              height: '4px',
                              borderRadius: '50%',
                              backgroundColor: '#D9D9D9',
                            }}
                          />
                          <Text>{prorateCalculateResponse?.working_days}</Text>
                        </Box>
                      </Box>
                      <Box
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          padding: '16px',
                          gap: '24px',
                          width: '100%',
                        }}
                      >
                        <Box
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            borderBottom: '1px solid #D3DFE7',
                            padding: '12px 0px',
                          }}
                        >
                          <Text style={{ fontSize: '14px', width: '200px' }}>Monthly Salary</Text>
                          <Text style={{ fontSize: '14px' }}>
                            <Currency amount={prorateCalculateResponse?.monthly_salary ?? 0} />
                          </Text>
                        </Box>
                        <Box
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            borderBottom: '1px solid #D3DFE7',
                            padding: '12px 0px',
                          }}
                        >
                          <Text style={{ fontSize: '14px', width: '200px' }}>
                            Total Days in Month
                          </Text>
                          <Text style={{ fontSize: '14px' }}>
                            {prorateCalculateResponse?.total_days_in_month} days
                          </Text>
                        </Box>
                        <Box
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            borderBottom: '1px solid #D3DFE7',
                            padding: '12px 0px',
                          }}
                        >
                          <Text style={{ fontSize: '14px', width: '200px' }}>Working Days</Text>
                          <Text style={{ fontSize: '14px' }}>
                            {prorateCalculateResponse?.working_days} days
                          </Text>
                        </Box>
                        <Box
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            borderBottom: '1px solid #D3DFE7',
                            padding: '12px 0px',
                          }}
                        >
                          <Text style={{ fontSize: '14px', width: '200px' }}>Daily Rate</Text>
                          <Text style={{ fontSize: '14px' }}>
                            <Currency amount={prorateCalculateResponse?.daily_rate ?? 0} />
                          </Text>
                        </Box>
                      </Box>
                      <Box style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        <Box
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <Box>Prorated Salary</Box>
                          <Box style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                            <Text style={{ fontWeight: '700', fontSize: '14px' }}>
                              <Currency amount={prorateCalculateResponse?.prorated_salary} />
                            </Text>
                            <Button
                              onClick={handleApplyProrateToStaff}
                              pale
                              style={{ color: '#2060EB' }}
                              loading={applyingProrateToStaff}
                              disabled={applyingProrateToStaff}
                              progress={applyingProrateToStaff}
                            >
                              Apply
                            </Button>
                          </Box>
                        </Box>
                        <Box style={{ backgroundColor: '#F5F5F7', padding: '12px 16px' }}>
                          <Text>
                            Calculation:{' '}
                            <Currency amount={prorateCalculateResponse?.monthly_salary} /> ÷{' '}
                            {prorateCalculateResponse?.total_days_in_month} days ×{' '}
                            {prorateCalculateResponse?.working_days} working days
                          </Text>
                        </Box>
                      </Box>
                    </Box>
                  )
                ) : (
                  <Box>
                    <CustomEmptyState
                      image={ProrateSalaryCalculator}
                      info="Enter employee details and calculate to see prorated salary breakdown."
                    />
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default ProratedSalaryCalculatorModal;
