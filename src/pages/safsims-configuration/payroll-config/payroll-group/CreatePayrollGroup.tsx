import {
  Avatar,
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import {
  CreatePayrollGroupRequest,
  PayrollGroupItemRequest,
  PayrollGroupResponse,
  PayrollGroupStaffRequest,
  StaffDto,
} from 'generated';
import { useAllStaffGet } from 'pages/lesson-plan/hooks/useLessonPlan.service';
import { useEffect, useMemo, useState } from 'react';
import { nameOrder } from 'utils/utils';
import useGetPayrollItems from '../entitlement/hooks/useGetPayrollItems';
import usePayrollGroup from './hooks/usePayrollGroup';

type CreatePayrollGroupProps = {
  open: boolean;
  onClose: () => void;
  selectedItem?: PayrollGroupResponse;
  createCallBack: () => void;
};

const Step3 = ({ formData, selectedItem, onClose, onBack, createCallBack }) => {
  const { staffContent } = useAllStaffGet({ paginated: false });
  const [search, setSearch] = useState('');

  const modiStaffList = useMemo(() => {
    return staffContent?.filter((staff) => {
      if (search) {
        const name = nameOrder({ data: staff });
        return name?.includes(search) || staff.staff_id?.includes(search);
      } else {
        return true;
      }
    });
  }, [staffContent, search]);

  const [selectedStaff, setSelectedStaff] = useState<Record<string, StaffDto>>({});

  useEffect(() => {
    if (formData?.staffs && Object.entries(formData?.staffs)?.length > 0) {
      setSelectedStaff(formData.staffs);
    }
  }, [formData?.staffs]);

  const addStaff = (staff: StaffDto) => {
    if (staff?.id) {
      const newDic = { ...selectedStaff };
      newDic[staff?.id] = staff;
      setSelectedStaff(() => newDic);
    }
  };
  const removeStaff = (staffId: string) => {
    if (staffId) {
      const newDic = { ...selectedStaff };
      delete newDic[staffId];
      setSelectedStaff(() => newDic);
    }
  };

  const { loadingSave, postPayrollGroup, putPayrollGroup } = usePayrollGroup();

  const handleSubmit = async () => {
    const staffList: PayrollGroupStaffRequest[] = Object?.entries(selectedStaff)?.map(([key]) => ({
      staff_id: key,
    }));

    const payload: CreatePayrollGroupRequest = {
      name: formData?.name,
      description: formData?.description,
      staff: staffList,
      items: formData?.items,
    };

    if (selectedItem?.id) {
      const editResponse = await putPayrollGroup({
        id: selectedItem?.id,
        request: { status: selectedItem?.status ?? 'ACTIVE', ...payload },
      });
      if (editResponse?.success) {
        createCallBack();
      }
    } else {
      const createResponse = await postPayrollGroup(payload);
      if (createResponse?.success) {
        createCallBack();
      }
    }
  };

  const selectedStaffList = Object.entries(selectedStaff);

  return (
    <Box pad="10px">
      <Box pad="5px 0 ">
        <Input
          type="search"
          block
          placeholder="Search by name or id"
          value={search}
          onChange={(e) => setSearch(e?.target?.value)}
        />
      </Box>

      {selectedStaffList?.length > 0 ? (
        <>
          <Box pad="5px 0">
            <Text>
              Selected Staff: <b>{selectedStaffList?.length}</b>
            </Text>
          </Box>
          <Box pad="10px 0" display="flex" style={{ gap: '5px', flexWrap: 'wrap' }}>
            {selectedStaffList?.map(([id, staff], index) => {
              const name = nameOrder({ data: staff });
              return (
                <Box
                  key={`${staff?.id}-${index}`}
                  pad="5px"
                  display="flex"
                  style={{
                    border: `0.5px solid ${Theme.PrimaryColor}`,
                    borderRadius: Theme.SecondaryRadius,
                    backgroundColor: `${Theme.PrimaryColor}20`,
                    alignItems: 'center',
                  }}
                >
                  <Avatar src={staff?.profile_pic} name={name} round />
                  <Box style={{ marginLeft: '10px' }}>
                    <Text block> {name} </Text>
                    <Text size="10px" color={Theme.PrimaryGrey}>
                      {staff?.staff_id}
                    </Text>
                  </Box>
                  <i
                    className="saf-trash"
                    onClick={() => removeStaff(id)}
                    style={{ color: Theme.PrimaryRed, marginLeft: '50px', cursor: 'pointer' }}
                  />
                </Box>
              );
            })}
          </Box>
        </>
      ) : null}

      <Box pad="5px 0">
        <Text>Staff List: </Text>
      </Box>
      <Box pad="10px 0" style={{ maxHeight: '320px', overflowY: 'scroll' }}>
        {modiStaffList?.map((staff, index) => {
          const name = nameOrder({ data: staff });
          if (staff?.id && selectedStaff[staff?.id]) {
            return null;
          }
          return (
            <Box
              key={index}
              pad="10px"
              onClick={() => addStaff(staff)}
              display="flex"
              margin="0 0 5px 0"
              style={{
                border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                borderRadius: Theme.SecondaryRadius,
                cursor: 'pointer',
                alignItems: 'center',
              }}
            >
              <Avatar src={staff?.profile_pic} name={name} round />
              <Box style={{ marginLeft: '10px' }}>
                <Text block> {name} </Text>
                <Text size="10px" color={Theme.PrimaryGrey}>
                  {staff?.staff_id}
                </Text>
              </Box>
            </Box>
          );
        })}
      </Box>
      <Box pad="20px 0" display="flex">
        <Button onClick={onClose} fontColor="black" color="#D8D8E3">
          Cancel
        </Button>
        <Button
          onClick={onBack}
          fontColor="black"
          color="#D8D8E3"
          style={{ marginLeft: 'auto', marginRight: '10px' }}
        >
          Previous
        </Button>
        <Button
          onClick={handleSubmit}
          progress={loadingSave}
          disabled={selectedStaffList?.length < 1}
        >
          Save
        </Button>
      </Box>
    </Box>
  );
};

const Step2 = ({ formData, setFormData, onNext, onClose, onBack }) => {
  const { loadingFetch: loadingEn, items: entitlements } = useGetPayrollItems({
    type: 'ENTITLEMENT',
  });
  const { loadingFetch: loadingDu, items: deductions } = useGetPayrollItems({ type: 'DEDUCTION' });

  const [miniForm, setMiniForm] = useState<
    Record<string, { amount: number; type: 'FIX_AMOUNT' | 'PERCENTAGE' }>
  >({});

  useEffect(() => {
    if (formData?.items && Object.entries(formData.items)?.length > 0) {
      setMiniForm(formData.items);
    }
  }, [formData.items]);

  const handleMiniForm = (e: any, key: string, type: 'FIX_AMOUNT' | 'PERCENTAGE') => {
    e?.stopPropagation();
    const value = e?.target?.value;
    const newList = { ...miniForm };
    newList[key] = { amount: Number(value), type };
    setMiniForm(() => newList);
  };

  const handleSubmit = () => {
    const payload: PayrollGroupItemRequest[] = Object?.entries(miniForm)?.map(([key, value]) => ({
      fixed_amount: value?.type === 'FIX_AMOUNT' ? value.amount : undefined,
      payroll_item_id: key,
      percentage: value?.type === 'PERCENTAGE' ? value.amount : undefined,
    }));

    setFormData((prev) => ({ ...prev, items: payload }));
    onNext();
  };

  const totalEntitlement = useMemo(() => {
    let total = 0;

    Object.entries(miniForm)?.map(([key, { amount, type }]) => {
      const entitlement = entitlements?.filter((x) => x?.statutory)?.find((x) => x?.id === key);
      if (entitlement?.id) {
        if (entitlement?.calculation_type === 'PERCENTAGE' && entitlement?.base_entitlement_id) {
          const baseValue = miniForm[entitlement?.base_entitlement_id]?.amount ?? 0;
          const percValue = Number((baseValue * (amount / 100)).toFixed(2));
          total = total + percValue;
        } else {
          total = total + amount;
        }
      }
    });

    return total;
  }, [miniForm, entitlements]);

  const totalDeductions = useMemo(() => {
    let total = 0;

    Object.entries(miniForm)?.map(([key, { amount, type }]) => {
      const deduction = deductions?.filter((x) => x?.statutory)?.find((x) => x?.id === key);
      if (deduction?.id) {
        if (deduction?.calculation_type === 'PERCENTAGE' && deduction?.base_entitlement_id) {
          const baseValue = miniForm[deduction?.base_entitlement_id]?.amount ?? 0;
          const percValue = Number((baseValue * (amount / 100)).toFixed(2));
          total = total + percValue;
        } else {
          total = total + amount;
        }
      }
    });

    return total;
  }, [miniForm, deductions]);

  const isFormValid = true;

  const modiEntitlementList = entitlements
    ?.filter((x) => x.statutory)
    ?.sort((a, b) => {
      // 1️⃣ Always move 'Basic Salary' to the very top
      if (a.name?.toLowerCase() === 'basic salary') return -1;
      if (b.name?.toLowerCase() === 'basic salary') return 1;

      // 2️⃣ Then, move all FIX_AMOUNT above PERCENTAGE
      if (a.calculation_type === 'FIX_AMOUNT' && b.calculation_type !== 'FIX_AMOUNT') return -1;
      if (a.calculation_type !== 'FIX_AMOUNT' && b.calculation_type === 'FIX_AMOUNT') return 1;

      // 3️⃣ Keep the rest in their current order (or sort alphabetically if you prefer)
      return 0;
    });

  const modiDeducationList = deductions
    ?.filter((x) => x.statutory)
    ?.sort((a, b) => {
      // 2️⃣ Then, move all FIX_AMOUNT above PERCENTAGE
      if (a.calculation_type === 'FIX_AMOUNT' && b.calculation_type !== 'FIX_AMOUNT') return -1;
      if (a.calculation_type !== 'FIX_AMOUNT' && b.calculation_type === 'FIX_AMOUNT') return 1;

      // 3️⃣ Keep the rest in their current order (or sort alphabetically if you prefer)
      return 0;
    });

  return (
    <div>
      <Box>
        <Box pad="10px 0" display="flex" style={{ alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              background: Theme.PrimaryBorderColor,
              borderRadius: Theme.SecondaryRadius,
              padding: '5px 8px',
              fontWeight: '600',
            }}
          >
            Entitlement (<Currency amount={totalEntitlement ?? 0} />)
          </span>
          <hr style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}`, width: '100%' }} />
        </Box>
        {modiEntitlementList?.map((item) => {
          return (
            <Box pad="20px 0" key={item?.id}>
              <Input
                type="number"
                label={
                  <span>
                    {item?.name}{' '}
                    <span style={{ color: Theme.PrimaryGrey }}>
                      {item?.calculation_type === 'PERCENTAGE'
                        ? `(% ${item?.base_entitlement_name})`
                        : ''}
                    </span>
                  </span>
                }
                placeholder={`Enter the ${item?.name}`}
                value={item?.id ? miniForm[item?.id]?.amount : ''}
                max={100}
                onChange={(e) =>
                  handleMiniForm(
                    e,
                    item?.id ?? '',
                    item?.calculation_type === 'PERCENTAGE' ? 'PERCENTAGE' : 'FIX_AMOUNT',
                  )
                }
                block
              />
            </Box>
          );
        })}

        <Box pad="10px 0" display="flex" style={{ alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              background: Theme.PrimaryBorderColor,
              borderRadius: Theme.SecondaryRadius,
              padding: '5px 8px',
              fontWeight: '600',
            }}
          >
            Deduction (<Currency amount={totalDeductions ?? 0} />)
          </span>
          <hr style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}`, width: '100%' }} />
        </Box>

        {modiDeducationList?.map((item) => {
          return (
            <Box pad="20px 0" key={item?.id}>
              <Input
                type="number"
                label={
                  <span>
                    {item?.name}{' '}
                    <span style={{ color: Theme.PrimaryGrey }}>
                      ({item?.calculation_type === 'PERCENTAGE' ? '%' : ''}
                      {item?.base_entitlement_name})
                    </span>
                  </span>
                }
                placeholder={`Enter the ${item?.name}`}
                value={item?.id ? miniForm[item?.id]?.amount : ''}
                max={100}
                onChange={(e) =>
                  handleMiniForm(
                    e,
                    item?.id ?? '',
                    item?.calculation_type === 'PERCENTAGE' ? 'PERCENTAGE' : 'FIX_AMOUNT',
                  )
                }
                block
              />
            </Box>
          );
        })}

        <Box pad="20px 0" display="flex">
          <Button onClick={onClose} fontColor="black" color="#D8D8E3">
            Cancel
          </Button>
          <Button
            onClick={onBack}
            fontColor="black"
            color="#D8D8E3"
            style={{ marginLeft: 'auto', marginRight: '10px' }}
          >
            Previous
          </Button>
          <Button onClick={handleSubmit} disabled={!isFormValid}>
            Next
          </Button>
        </Box>
      </Box>
    </div>
  );
};

const Step1 = ({ formData, setFormData, onNext, onClose }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (formData?.name && formData?.description) {
      setName(formData.name);
      setDescription(formData.description);
    }
  }, [formData.description, formData.name]);

  const handleSubmit = () => {
    const payload = {
      name,
      description,
    };

    setFormData((prev) => ({ ...prev, ...payload }));
    onNext();
  };

  const isFormValid = name.trim() !== '' && description.trim() !== '';

  return (
    <Box pad="10px 0">
      <Box pad="20px 0">
        <Input
          label="Name"
          placeholder="Enter name..."
          block
          value={name}
          onChange={(e) => {
            e?.stopPropagation();
            setName(e?.target?.value);
          }}
        />
      </Box>
      <Box pad="20px 0">
        <Input
          label="Description"
          placeholder="Enter description..."
          block
          value={description}
          onChange={(e) => {
            e?.stopPropagation();
            setDescription(e?.target?.value);
          }}
        />
      </Box>
      <Box pad="20px 0" display="flex">
        <Button onClick={onClose} fontColor="black" color="#D8D8E3">
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={!isFormValid} style={{ marginLeft: 'auto' }}>
          Next
        </Button>
      </Box>
    </Box>
  );
};

const CreatePayrollGroup = ({
  open,
  onClose,
  selectedItem,
  createCallBack,
}: CreatePayrollGroupProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Record<string, any>>({});

  useEffect(() => {
    if (open && selectedItem?.id) {
      const items = {};
      selectedItem?.items?.forEach((x) => {
        if (x?.payroll_item_id) {
          items[x.payroll_item_id] = {
            amount: x?.calculation_type === 'PERCENTAGE' ? x?.percentage : x?.fixed_amount,
            type: x?.calculation_type,
          };
        }
      });

      const staffs = {};
      selectedItem?.staff?.forEach((s) => {
        if (s?.staff_id) {
          staffs[s.staff_id] = { id: s?.staff_id, first_name: s?.staff_name, last_name: '' };
        }
      });

      const newFormData = {
        name: selectedItem?.name,
        description: selectedItem?.description,
        items: items,
        staffs: staffs,
      };

      setFormData(() => ({ ...newFormData }));
    }
  }, [
    open,
    selectedItem?.description,
    selectedItem?.id,
    selectedItem?.items,
    selectedItem?.name,
    selectedItem?.staff,
  ]);

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="480px" height="100%" style={{ backgroundColor: '#fff' }}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="24px">
          <Box>
            <Text size="18px" style={{ fontWeight: '600', paddingBottom: '10px' }} block>
              Create New Payroll Group
            </Text>
            <Text size="14px" block>
              Step {currentStep}/3
            </Text>
            <Box display="flex" pad="5px 0" style={{ gap: '5px' }}>
              {[0, 1, 2].map((item) => (
                <Box
                  key={item}
                  style={{
                    height: '5px',
                    width: '40px',
                    borderRadius: Theme.SecondaryRadius,
                    background: currentStep > item ? Theme.PrimaryColor : Theme.PrimaryBorderColor,
                  }}
                />
              ))}
            </Box>

            {currentStep === 1 ? (
              <Step1
                onClose={onClose}
                formData={formData}
                setFormData={setFormData}
                onNext={() => setCurrentStep((prev) => prev + 1)}
              />
            ) : null}

            {currentStep === 2 ? (
              <Step2
                onClose={onClose}
                formData={formData}
                setFormData={setFormData}
                onNext={() => setCurrentStep((prev) => prev + 1)}
                onBack={() => setCurrentStep((prev) => prev - 1)}
              />
            ) : null}

            {currentStep === 3 ? (
              <Step3
                onClose={onClose}
                formData={formData}
                selectedItem={selectedItem}
                onBack={() => setCurrentStep((prev) => prev - 1)}
                createCallBack={createCallBack}
              />
            ) : null}
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default CreatePayrollGroup;
