import { Avatar, Box, Button, Input, Select, SideSheet, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import useCurrency from 'general-hooks/useCurrency';
import {
  PayrollItemAmount,
  PayrollRunDto,
  StaffPayrollRecordDto,
  UpdateStaffPayrollRecordRequest,
} from 'generated';
import { useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { handleError } from 'utils/utils';
import BankIcon from '../../../assets/bankicon.svg';
import Moneys from '../../../assets/moneys.svg';
import Wallet from '../../../assets/wallet-minus.svg';
import useUpdateStaffPayrollRecord from '../hooks/useUpdateEntitlements';
import AddPayrollItemModal from '../modals/AddPayrollItem';
import ProratedSalaryCalculatorModal from '../modals/ProratedSalaryCalculator';
import UpdateBankDetailsModal from '../modals/UpdateBankDetails';

type Props = {
  open: boolean;
  onclose: () => void;
  staffDetails?: StaffPayrollRecordDto | undefined;
  run?: PayrollRunDto | undefined;
  refetch?: any;
};

const InfoSidesheet = ({ open, onclose, staffDetails, refetch, run }: Props) => {
  const currency = useCurrency();
  const [entitlementAmount, setEntitlementAmount] = useState(0);

  const [deuctionAmount, setDeductionAmount] = useState(0);

  const [openAddPayrollItemModal, setOpenAddPayrollItemModal] = useState(false);

  const [addModalType, setAddModalType] = useState<'ENTITLEMENT' | 'DEDUCTION' | null>(null);

  const [openUpdateBankDetailsModal, setOpenUpdateBankDetailsModal] = useState(false);

  const [editingEntitlementId, setEditingEntitlementId] = useState<string | undefined>(undefined);

  const [editingDeductionId, setEditingDeductionId] = useState<string | undefined>(undefined);

  const [updateEntitlementItems, setUpdateEntitlementItems] = useState<
    PayrollItemAmount | undefined
  >(undefined);

  const [updateDeductionItems, setUpdateDeductionItems] = useState<PayrollItemAmount | undefined>(
    undefined,
  );

  const [duration, setDuration] = useState<SelectOptionType>();

  const [openProratedSalaryCalculatorModal, setOpenProratedSalaryCalculatorModal] = useState(false);

  const { loading, updateStaffPayrollRecord } = useUpdateStaffPayrollRecord();
  const manual_override = true;

  const request: UpdateStaffPayrollRecordRequest = {
    manual_override,
    entitlements: [
      ...(staffDetails?.entitlements
        ?.filter((e) => e?.payroll_item_id !== editingEntitlementId) // remove old version
        ?.map((e) => ({
          payroll_item_id: e?.payroll_item_id as string,
          amount: e?.amount as number,
        })) ?? []),

      ...(updateEntitlementItems
        ? [{ payroll_item_id: editingEntitlementId ?? '', amount: entitlementAmount }]
        : []),
    ],
    deductions: [
      ...(staffDetails?.deductions
        ?.filter((d) => d?.payroll_item_id !== editingDeductionId)
        ?.map((d) => ({
          payroll_item_id: d?.payroll_item_id as string,
          amount: d?.amount as number,
        })) ?? []),

      ...(updateDeductionItems
        ? [{ payroll_item_id: editingDeductionId ?? '', amount: deuctionAmount }]
        : []),
    ],
    ...(duration?.value ? { duration_months: duration.value } : {}),
  };

  const handleClose = () => {
    setEntitlementAmount(0);
    setDeductionAmount(0);
    setEditingEntitlementId(undefined);
    setEditingDeductionId(undefined);
    setUpdateEntitlementItems(undefined);
    setDuration(null);
  };

  const handleSubmit = async () => {
    try {
      const res = await updateStaffPayrollRecord(
        staffDetails?.payroll_run_id as string,
        staffDetails?.staff_id as string,
        request,
      );
      if (res?.success) {
        handleClose();
        refetch();
      }
    } catch (error) {
      handleError(error);
    }
  };

  const durationOptions = [
    { label: '1 month', value: 1 },
    { label: '2 months', value: 2 },
    { label: '4 months', value: 4 },
    { label: '6 months', value: 6 },
    { label: '8 months', value: 8 },
    { label: '12 months', value: 12 },
  ];

  const handleEntitlementAmount = (e) => {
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
    setEntitlementAmount(value);
  };

  const handleDeductionAmount = (e) => {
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
    setDeductionAmount(value);
  };

  return (
    <>
      <SideSheet
        open={open}
        onClose={onclose}
        width="700px"
        style={{ overflowY: 'scroll', scrollbarWidth: 'none' }}
      >
        <Box
          pad="24px"
          style={{
            height: '100vh',
            overflowY: 'scroll',
            scrollbarWidth: 'none',
            backgroundColor: '#FFFFFF',
          }}
        >
          <Box
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}
          >
            <Box
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}
            >
              <Avatar
                src={staffDetails?.staff_profile_pic}
                name={staffDetails?.staff_name || ''}
                size="48px"
                round
              />
              <Text style={{ fontWeight: '500' }}>{staffDetails?.staff_name}</Text>
              <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Text>{staffDetails?.staff_id}</Text>
                <div
                  style={{
                    width: '4px',
                    height: '4px',
                    borderRadius: '50%',
                    backgroundColor: '#D9D9D9',
                  }}
                />
                <Text>{staffDetails?.staff_role}</Text>
              </Box>
              <Button
                pale
                style={{ color: '#0066F5', borderColor: '#BFD8FC', backgroundColor: '#fff' }}
                onClick={() => {
                  setOpenProratedSalaryCalculatorModal(true);
                }}
              >
                Prorate calculator
              </Button>
            </Box>
            <Box
              style={{
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                alignItems: 'baseline',
              }}
            >
              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <Box style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Box>
                    <Avatar
                      src={BankIcon}
                      size="40px"
                      round
                      style={{ backgroundColor: '#FBEFCA' }}
                    />
                  </Box>
                  <Box
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <Text style={{ fontWeight: '500', fontSize: '14px' }}>
                      Financial Information
                    </Text>
                    <Text>Details of the bank, Pension and Housing fund</Text>
                  </Box>
                </Box>
                <Box>
                  {run?.status === 'DRAFT' || run?.status === 'REJECTED' ? (
                    <Button
                      pale
                      style={{ color: '#383A3F', borderColor: '#D8D8E3' }}
                      onClick={() => setOpenUpdateBankDetailsModal(true)}
                    >
                      Update details
                    </Button>
                  ) : null}
                </Box>
              </Box>
              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  margin: '24px 0px',
                }}
              >
                <Box
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Text style={{ fontWeight: '500', fontSize: '14px' }}>
                    {staffDetails?.staff_bank_name}
                  </Text>
                  <Text>Bank Name</Text>
                </Box>
                <Box
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Text style={{ fontWeight: '500', fontSize: '14px' }}>
                    {staffDetails?.staff_account_number}
                  </Text>
                  <Text>Account Number</Text>
                </Box>
                <Box
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Text style={{ fontWeight: '500', fontSize: '14px' }}>
                    {staffDetails?.staff_pfa_name}
                  </Text>
                  <Text>PFA Name</Text>
                </Box>
                <Box
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Text style={{ fontWeight: '500', fontSize: '14px' }}>
                    {staffDetails?.staff_pfa_number}
                  </Text>
                  <Text>PFA Number</Text>
                </Box>
              </Box>
              <Box
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Text style={{ fontWeight: '500', fontSize: '14px' }}>
                  {staffDetails?.staff_nhf_number}
                </Text>
                <Text>NHF Number</Text>
              </Box>
            </Box>
            <Box
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
              }}
            >
              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <Box style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Box>
                    <Avatar src={Moneys} size="40px" round style={{ backgroundColor: '#CAF5E6' }} />
                  </Box>
                  <Box
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <Text style={{ fontWeight: '500', fontSize: '14px' }}>Entitlements</Text>
                    <Text>Update and add entitlements where it applies</Text>
                  </Box>
                </Box>
                <Box>
                  {run?.status === 'DRAFT' || run?.status === 'REJECTED' ? (
                    <Button
                      pale
                      style={{ color: '#383A3F', borderColor: '#D8D8E3' }}
                      onClick={() => {
                        setAddModalType('ENTITLEMENT');
                        setOpenAddPayrollItemModal(true);
                      }}
                    >
                      Add entitlement
                    </Button>
                  ) : null}
                </Box>
              </Box>
              <Box
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  border: '1px solid #E5E7EB',
                  borderRadius: '12px',
                  padding: editingEntitlementId !== undefined ? '24px' : '16px',
                  gap: '16px',
                  width: '100%',
                  marginTop: '20px',
                }}
              >
                {staffDetails?.entitlements?.map((item, index) => {
                  const isEditing = editingEntitlementId === item?.payroll_item_id;
                  const updatedEntitlement: PayrollItemAmount = {
                    payroll_item_id: editingEntitlementId ?? '',
                    amount: entitlementAmount,
                  };
                  return (
                    <Box
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      }}
                    >
                      <Text style={{ fontSize: '14px', width: '200px' }}>
                        {item?.payroll_item_name}
                      </Text>
                      {isEditing ? (
                        <Box>
                          <Input
                            currency={currency ?? 'NGN'}
                            type="currency"
                            hideCurrencyLabel
                            value={entitlementAmount}
                            onChange={(e) => handleEntitlementAmount(e)}
                            style={{ width: '100%' }}
                          />
                        </Box>
                      ) : (
                        <Text style={{ fontSize: '14px' }}>
                          <Currency amount={item?.amount} />
                        </Text>
                      )}
                      {isEditing ? (
                        <Box style={{ width: '30%', marginLeft: '16px' }}>
                          <Select
                            placeholder="Select duration"
                            style={{ width: '100%' }}
                            loading={false}
                            options={durationOptions?.map((item) => ({
                              label: item?.label,
                              value: item?.value,
                            }))}
                            value={duration}
                            onChange={(e) => {
                              setDuration(e);
                            }}
                          />
                        </Box>
                      ) : null}
                      {isEditing ? (
                        <Button
                          pale
                          style={{ color: 'red', borderColor: 'white', marginLeft: '16px' }}
                          onClick={() => {
                            setEntitlementAmount(0);
                            setDuration(null);
                            setUpdateEntitlementItems(undefined);
                            setEditingEntitlementId(undefined);
                          }}
                        >
                          Cancel
                        </Button>
                      ) : null}
                      {(run?.status === 'DRAFT' || run?.status === 'REJECTED') &&
                        (isEditing ? (
                          <Button
                            pale
                            style={{ color: '#2060EB', borderColor: 'white' }}
                            onClick={() => {
                              handleSubmit();
                              setEditingEntitlementId(undefined);
                              setUpdateEntitlementItems(undefined);
                            }}
                          >
                            Save Change
                          </Button>
                        ) : (
                          <Button
                            pale
                            style={{ color: '#2060EB', borderColor: 'white' }}
                            onClick={() => {
                              setEditingEntitlementId(item?.payroll_item_id);
                              setUpdateEntitlementItems(updatedEntitlement);
                            }}
                          >
                            Change
                          </Button>
                        ))}
                    </Box>
                  );
                })}
              </Box>
            </Box>
            <Box
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
              }}
            >
              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <Box style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Box>
                    <Avatar src={Wallet} size="40px" round style={{ backgroundColor: '#F5C6D6' }} />
                  </Box>
                  <Box
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <Text style={{ fontWeight: '500', fontSize: '14px' }}>Deductions</Text>
                    <Text>Update and add deductions where it applies</Text>
                  </Box>
                </Box>
                <Box>
                  {run?.status === 'DRAFT' || run?.status === 'REJECTED' ? (
                    <Button
                      pale
                      style={{ color: '#383A3F', borderColor: '#D8D8E3' }}
                      onClick={() => {
                        setAddModalType('DEDUCTION');
                        setOpenAddPayrollItemModal(true);
                      }}
                    >
                      Add deduction
                    </Button>
                  ) : null}
                </Box>
              </Box>
              <Box
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  border: '1px solid #E5E7EB',
                  borderRadius: '12px',
                  padding: '16px',
                  gap: '16px',
                  width: '100%',
                  marginTop: '20px',
                }}
              >
                {staffDetails?.deductions?.map((item, index) => {
                  const isEditing = editingDeductionId === item?.payroll_item_id;
                  const updatedDeduction: PayrollItemAmount = {
                    payroll_item_id: editingDeductionId ?? '',
                    amount: deuctionAmount,
                  };
                  return (
                    <Box
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      }}
                    >
                      <Text style={{ fontSize: '14px', width: '200px' }}>
                        {item?.payroll_item_name}
                      </Text>
                      {isEditing ? (
                        <Box>
                          <Input
                            currency={currency ?? 'NGN'}
                            type="currency"
                            hideCurrencyLabel
                            value={deuctionAmount}
                            onChange={(e) => handleDeductionAmount(e)}
                            style={{ width: '100%' }}
                          />
                        </Box>
                      ) : (
                        <Text style={{ fontSize: '14px' }}>
                          <Currency amount={item?.amount} />
                        </Text>
                      )}
                      {isEditing ? (
                        <Box style={{ width: '30%', marginLeft: '16px' }}>
                          <Select
                            placeholder="Select duration"
                            style={{ width: '100%' }}
                            loading={false}
                            options={durationOptions?.map((item) => ({
                              label: item?.label,
                              value: item?.value,
                            }))}
                            value={duration}
                            onChange={(e) => {
                              setDuration(e);
                            }}
                          />
                        </Box>
                      ) : null}
                      {isEditing ? (
                        <Button
                          pale
                          style={{ color: 'red', borderColor: 'white', marginLeft: '16px' }}
                          onClick={() => {
                            setDeductionAmount(0);
                            setDuration(null);
                            setUpdateDeductionItems(undefined);
                            setEditingDeductionId(undefined);
                          }}
                        >
                          Cancel
                        </Button>
                      ) : null}
                      {(run?.status === 'DRAFT' || run?.status === 'REJECTED') &&
                        (isEditing ? (
                          <Button
                            pale
                            style={{ color: '#2060EB', borderColor: 'white' }}
                            onClick={() => {
                              handleSubmit();
                              setEditingDeductionId(undefined);
                              setUpdateDeductionItems(undefined);
                            }}
                          >
                            Save Change
                          </Button>
                        ) : (
                          <Button
                            pale
                            style={{ color: '#2060EB', borderColor: 'white' }}
                            onClick={() => {
                              setEditingDeductionId(item?.payroll_item_id);
                              setUpdateDeductionItems(updatedDeduction);
                            }}
                          >
                            Change
                          </Button>
                        ))}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>
        </Box>
      </SideSheet>

      <UpdateBankDetailsModal
        open={openUpdateBankDetailsModal}
        close={() => setOpenUpdateBankDetailsModal(false)}
        staffDetails={staffDetails}
        refetch={refetch}
      />

      {addModalType && (
        <AddPayrollItemModal
          open={openAddPayrollItemModal}
          close={() => {
            setOpenAddPayrollItemModal(false);
            setAddModalType(null);
          }}
          sheetClose={onclose}
          staffDetails={staffDetails}
          refetch={refetch}
          type={addModalType}
        />
      )}

      <ProratedSalaryCalculatorModal
        open={openProratedSalaryCalculatorModal}
        close={() => setOpenProratedSalaryCalculatorModal(false)}
        staffDetails={staffDetails}
        refetch={refetch}
      />
    </>
  );
};

export default InfoSidesheet;
