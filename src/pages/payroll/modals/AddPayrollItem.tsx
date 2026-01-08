import {
  Box,
  Button,
  Checkbox,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import useCurrency from 'general-hooks/useCurrency';
import {
  StaffPayrollEntitlementDto,
  StaffPayrollRecordDto,
  UpdateStaffPayrollRecordRequest,
} from 'generated';
import useGetPayrollItems from 'pages/safsims-configuration/payroll-config/entitlement/hooks/useGetPayrollItems';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { handleError } from 'utils/utils';
import useGetStaffPayrollRecord from '../hooks/useGetStaffPayrollHistoryUsingId';
import useUpdateStaffPayrollRecord from '../hooks/useUpdateEntitlements';

interface IAddPayrollItemModal {
  close: () => void;
  sheetClose: () => void;
  open: boolean;
  refetch?: any;
  staffDetails?: StaffPayrollRecordDto;
  type: 'ENTITLEMENT' | 'DEDUCTION';
}

interface PayrollOption {
  label: string | undefined;
  value: string | undefined;
  extra: StaffPayrollEntitlementDto;
  isNew?: boolean;
}

const AddPayrollItemModal = ({
  close,
  open,
  refetch,
  staffDetails,
  sheetClose,
  type,
}: IAddPayrollItemModal) => {
  const isEntitlement = type === 'ENTITLEMENT';
  const labelText = isEntitlement ? 'Entitlement' : 'Deduction';
  const titleText = `Add A${isEntitlement ? 'n' : ''} ${labelText}`;

  const {
    fetchStaffRecord,
    loadingRecord,
    record,
    refetch: refetchStaffPayrollRecord,
  } = useGetStaffPayrollRecord(
    staffDetails?.payroll_run_id as string,
    staffDetails?.staff_id as string,
  );

  const [itemsList, setItemsList] = useState<PayrollOption[]>(() => {
    const source = isEntitlement ? record?.entitlements : record?.deductions;
    return (
      source?.map((item) => ({
        label: item?.payroll_item_name,
        value: item?.id,
        extra: item,
      })) ?? []
    );
  });

  useEffect(() => {
    const source = isEntitlement ? record?.entitlements : record?.deductions;
    if (source?.length) {
      setItemsList(
        source.map((item) => ({
          label: item?.payroll_item_name,
          value: item?.id,
          extra: item,
        })),
      );
    }
  }, [record, isEntitlement]);

  const [duration, setDuration] = useState<SelectOptionType>();
  const [amount, setAmount] = useState(0);
  const [isPermanent, setIsPermanent] = useState(false);

  const { items, loadingFetch: loadingItems } = useGetPayrollItems({ type });
  const { loading, updateStaffPayrollRecord } = useUpdateStaffPayrollRecord();

  const manual_override = true;
  const currency = useCurrency();

  const request: UpdateStaffPayrollRecordRequest = {
    manual_override,
    entitlements: [
      ...(isEntitlement
        ? itemsList.map((e) => ({
            payroll_item_id: e.extra?.payroll_item_id as string,
            amount: e.extra?.amount as number,
          }))
        : staffDetails?.entitlements?.map((e) => ({
            payroll_item_id: e?.payroll_item_id as string,
            amount: e?.amount as number,
          })) ?? []),
    ],
    deductions: [
      ...(!isEntitlement
        ? itemsList.map((d) => ({
            payroll_item_id: d.extra?.payroll_item_id as string,
            amount: d.extra?.amount as number,
          }))
        : staffDetails?.deductions?.map((d) => ({
            payroll_item_id: d?.payroll_item_id as string,
            amount: d?.amount as number,
          })) ?? []),
    ],
    ...(duration?.value ? { duration_months: duration.value } : {}),
  };

  const handleAmount = (e) => {
    let value = e.target.value.replace(/[^0-9.]/g, '');
    const parts = value.split('.');
    if (parts.length > 2) value = parts[0] + '.' + parts.slice(1).join('');
    if (value.startsWith('00')) value = value.replace(/^0+/, '0');
    else if (value.startsWith('0') && value[1] !== '.' && value.length > 1)
      value = value.replace(/^0+/, '');
    e.target.value = value;
    setAmount(value);

    setItemsList((prev) =>
      prev.map((ent) =>
        !ent?.isNew ? ent : { ...ent, extra: { ...ent.extra, amount: Number(value) || 0 } },
      ),
    );
  };

  const handleSelectionChange = (selectedOptions) => {
    setItemsList((prev) => {
      const selectedIds = selectedOptions?.map((opt) => opt.value) || [];
      return selectedIds.map((id) => {
        const existing = prev.find((ent) => ent.value === id);
        if (existing) return existing;
        const fullItem = items?.find((i) => i.id === id);
        return {
          label: fullItem?.name,
          value: fullItem?.id,
          extra: {
            payroll_item_id: fullItem?.id,
            payroll_item_name: fullItem?.name,
            amount: amount || 0,
          },
          isNew: true,
        };
      });
    });
  };

  const durationOptions = [
    { label: '1 month', value: 1 },
    { label: '2 months', value: 2 },
    { label: '4 months', value: 4 },
    { label: '6 months', value: 6 },
    { label: '8 months', value: 8 },
    { label: '12 months', value: 12 },
  ];

  const handleClose = () => {
    setDuration(null);
    setAmount(0);
    close();
  };

  const handleSubmit = async () => {
    try {
      const res = await updateStaffPayrollRecord(
        staffDetails?.payroll_run_id as string,
        staffDetails?.staff_id as string,
        request,
      );
      if (res?.success) {
        setItemsList((prev) => prev.map(({ isNew, ...rest }) => ({ ...rest })));
        refetch?.();
        handleClose();
        sheetClose();
      }
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <Modal onClose={handleClose} open={open}>
      <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
        <ModalClose onClick={handleClose}>&times;</ModalClose>
        <Box pad="24px">
          <Text size="18px" style={{ fontWeight: 600 }}>
            {titleText}
          </Text>

          <Box style={{ marginTop: 30, marginBottom: 8 }}>
            <Select
              label={labelText}
              placeholder={`Select ${labelText.toLowerCase()}`}
              style={{ width: '100%' }}
              isMulti
              loading={loadingItems && loadingRecord}
              options={items?.map((item) => ({
                ...item,
                label: item?.name,
                value: item?.id,
                isDisabled: itemsList?.some((ent) => ent?.extra?.payroll_item_id === item?.id),
              }))}
              value={itemsList}
              onChange={handleSelectionChange}
            />
          </Box>

          <Box style={{ marginTop: 30, marginBottom: 8 }}>
            <Input
              label="Amount"
              currency={currency ?? 'NGN'}
              type="currency"
              hideCurrencyLabel
              value={amount}
              onChange={handleAmount}
              style={{ width: '100%' }}
            />
          </Box>

          {!isPermanent && (
            <Box style={{ marginTop: 30, marginBottom: 8 }}>
              <Select
                label="Duration"
                placeholder="Select duration"
                style={{ width: '100%' }}
                options={durationOptions}
                // options={durationOptions?.map((item) => ({ label: item?.label, value: item?.value, }))}
                value={duration}
                onChange={setDuration}
              />
            </Box>
          )}

          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              marginTop: 16,
              marginBottom: 24,
            }}
          >
            <Checkbox
              checked={isPermanent}
              onChange={(e) => {
                e.stopPropagation();
                setIsPermanent(!isPermanent);
              }}
              size="15px"
            />
            <Box style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Text style={{ fontWeight: 500, fontSize: 14 }}>Permanent Addition</Text>
              <Text style={{ fontSize: 14 }}>
                This {labelText.toLowerCase()} will be a fixed addition to their payroll details
              </Text>
            </Box>
          </Box>

          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Button onClick={handleClose} fontColor="black" color="#D8D8E3">
              Cancel
            </Button>
            <Button color="#0066F5" onClick={handleSubmit} progress={loading} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit'}
            </Button>
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default AddPayrollItemModal;
