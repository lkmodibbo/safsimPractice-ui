import {
  Box,
  Button,
  Checkbox,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  RadioButton,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { CreatePayrollItemRequest, PayrollItemDto } from 'generated';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import useEntitlement from './hooks/useEntitlement';

type CreateEntitlementModalProps = {
  open: boolean;
  onClose: () => void;
  type: 'DEDUCTION' | 'ENTITLEMENT';
  selectedItem?: PayrollItemDto;
  baseList: PayrollItemDto[];
  callback: () => void;
  refetch: () => void;
};

const CreateEntitlementModal = ({
  open,
  onClose,
  type,
  selectedItem,
  baseList,
  callback,
  refetch,
}: CreateEntitlementModalProps) => {
  const [saveAnother, setSaveAnother] = useState(false);

  const {
    loadingFetch,
    fetchAllPayrollItems,
    allPayrollItems,
    loadingSave,
    postPayrollItem,
    putPayrollItem,
  } = useEntitlement();

  useEffect(() => {
    if (open) {
      fetchAllPayrollItems();
    }
  }, [fetchAllPayrollItems, open]);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedBase, setSelectedBase] = useState<SelectOptionType | null>(null);
  const [calcType, setCalcType] = useState<'FIX_AMOUNT' | 'PERCENTAGE'>('FIX_AMOUNT');
  const [status, setStatus] = useState<'STATURATORY' | 'OPTIONAL'>('STATURATORY');

  useEffect(() => {
    if (open && selectedItem?.id) {
      setName(selectedItem?.name ?? '');
      setDescription(selectedItem?.description ?? '');
      setCalcType(selectedItem?.calculation_type as 'FIX_AMOUNT' | 'PERCENTAGE');
      setStatus(() => (selectedItem?.statutory ? 'STATURATORY' : 'OPTIONAL'));
      setSaveAnother(false);
      if (selectedItem?.calculation_type === 'PERCENTAGE') {
        setSelectedBase({
          label: selectedItem?.base_entitlement_name ?? '',
          value: selectedItem?.base_entitlement_id,
        });
      }
    }
  }, [
    open,
    selectedItem?.base_entitlement_id,
    selectedItem?.base_entitlement_name,
    selectedItem?.calculation_type,
    selectedItem?.description,
    selectedItem?.id,
    selectedItem?.name,
    selectedItem?.statutory,
  ]);

  const {} = useEntitlement();

  const handleSubmit = async () => {
    const createPayload: CreatePayrollItemRequest = {
      name,
      description,
      statutory: status === 'STATURATORY' ? true : false,
      type: type,
      calculation_type: calcType,
      base_entitlement_id: calcType === 'PERCENTAGE' ? selectedBase?.value : undefined,
    };

    if (selectedItem?.id) {
      const createResponse = await putPayrollItem({ id: selectedItem.id, request: createPayload });
      if (createResponse?.success) {
        callback();
      }
    } else {
      const createResponse = await postPayrollItem(createPayload);
      if (createResponse?.success) {
        if (saveAnother) {
          setName('');
          setDescription('');
          setSelectedBase(null);
          setCalcType('FIX_AMOUNT');
          setStatus('STATURATORY');
          refetch();
          fetchAllPayrollItems();
        } else {
          callback();
        }
      }
    }
  };

  const isFormValid = name.trim() !== '' && description.trim() !== '';

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="480px" height="100%" style={{ backgroundColor: '#fff' }}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="24px">
          <Box>
            <Text size="18px" style={{ fontWeight: '600' }}>
              {selectedItem?.id ? `Add New` : `Edit`}{' '}
              {type === 'ENTITLEMENT' ? `Entitlement` : 'Deduction'}
            </Text>
            <Box pad="40px 0 10px">
              <Input
                label="Name"
                placeholder="e.g Hazard Allowance"
                block
                value={name}
                onChange={(e) => {
                  e?.stopPropagation();
                  setName(e?.target?.value);
                }}
              />
            </Box>
            <Box pad="30px 0 20px">
              <Input
                label="Description"
                placeholder="Enter a brief description."
                block
                value={description}
                onChange={(e) => {
                  e?.stopPropagation();
                  setDescription(e?.target?.value);
                }}
              />
            </Box>

            <Box pad="10px 0">
              <Text block bold>
                Calculation Type
              </Text>
              <RadioButton
                onClick={(e) => {
                  e.stopPropagation();
                  setCalcType('FIX_AMOUNT');
                }}
                checked={calcType === 'FIX_AMOUNT'}
                name="calcType"
                label="Fix Amount"
                elevate="high"
                size="20px"
              />
              <RadioButton
                onClick={(e) => {
                  e.stopPropagation();
                  setCalcType('PERCENTAGE');
                }}
                checked={calcType === 'PERCENTAGE'}
                name="calcType"
                label="Percentage"
                elevate="high"
                size="20px"
              />
            </Box>

            {calcType === 'PERCENTAGE' ? (
              <Box pad="20px 0">
                <Select
                  block
                  options={allPayrollItems
                    ?.filter((x) => !x?.deleted)
                    ?.map((item) => ({ label: item?.name, value: item?.id }))}
                  label="Base Entitlement"
                  placeholder="Select base entitlement..."
                  value={selectedBase}
                  onChange={(value) => setSelectedBase(value)}
                />
              </Box>
            ) : null}

            <Box pad="10px 0">
              <span
                onClick={() =>
                  setStatus((prev) => (prev === 'STATURATORY' ? 'OPTIONAL' : 'STATURATORY'))
                }
                style={{ cursor: 'pointer' }}
              >
                <Checkbox
                  label={
                    <Box margin="0 0 0 -5px" style={{ alignItems: 'center', cursor: 'pointer' }}>
                      <Text style={{ margin: '0 0 0 5px' }} bold block>
                        {' '}
                        Statutory Entitlement{' '}
                      </Text>
                      <Text style={{ margin: '0 0 0 5px' }}>
                        Not selecting this implies that this entitlement is optional
                      </Text>
                    </Box>
                  }
                  elevate="high"
                  spaceLeft="-8px"
                  lineColor={Theme.PrimaryBorderColor}
                  thickness="1.5px"
                  onClick={() => {}}
                  checked={status === 'STATURATORY'}
                />
              </span>
            </Box>
          </Box>
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              justifyContent: 'space-between',
            }}
          >
            <Box
              style={{
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {selectedItem?.id ? null : (
                <span onClick={() => setSaveAnother((prev) => !prev)}>
                  <Checkbox
                    label="Save & add another"
                    checked={saveAnother}
                    onClick={() => {}}
                    size="15px"
                  />
                </span>
              )}
            </Box>
            <Box
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Button onClick={onClose} fontColor="black" color="#D8D8E3">
                Cancel
              </Button>
              <Button
                color="#0066F5"
                onClick={handleSubmit}
                progress={loadingSave}
                disabled={!isFormValid || loadingSave}
              >
                {loadingSave ? 'Saving...' : 'Save'}
              </Button>
            </Box>
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default CreateEntitlementModal;
