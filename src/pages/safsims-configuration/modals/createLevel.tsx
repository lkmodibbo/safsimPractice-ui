import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Switch,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useEffect, useMemo, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const listOfOrders = Array.from({ length: 30 }, (_, i) => i + 1).map((number) => {
  return { label: number.toString(), value: number.toString() };
});

interface ISelected {
  label: string;
  value: boolean | null;
}

const CreateClassLevel = ({
  open,
  close,
  form,
  buttonLoading,
  createClassLevel,
  editData,
  edit,
  editClassLevel,
  resetModals,
  createModal,
  listOfClassLevelsWithArms,
  classLevelsList,
}) => {
  const { getFieldProps, getFieldError, validateFields, resetFields, getFieldValue } = form;

  const options: ISelected[] = useMemo(
    () => [
      {
        label: 'Normal Level',
        value: false,
      },
      {
        label: 'Combined Level',
        value: null,
      },
      {
        label: 'Early Years Level',
        value: true,
      },
    ],
    [],
  );

  const [classStatus, setClassStatus] = useState(editData?.active_status);
  const [earlyYears, setEarlyYears] = useState<boolean | null>(false);
  const [selected, setSelected] = useState<ISelected>(options[0]);

  const [nameError, setNameError] = useState('');
  const [shortNameError, setShortNameError] = useState('');

  const filteredOrders = listOfOrders.filter(
    ({ value }) =>
      !listOfClassLevelsWithArms?.some(({ class_order }) => class_order.toString() === value),
  );

  let errors;

  useEffect(() => {
    if (edit && editData) {
      setClassStatus(editData?.active_status);
      setEarlyYears(editData?.early_years);
      const val = options.find(({ value }) => value === editData?.early_years);
      setSelected(val!);
    }
  }, [editData, edit, options]);

  useEffect(() => {
    if (createModal === false) {
      resetFields();
      setEarlyYears(false);
      setSelected(options[0]);
    }
  }, [createModal, options, resetFields]);

  const onClose = () => {
    close();
    resetModals();
    resetFields();
  };

  const handleSwitch = (e) => {
    setClassStatus(e.target.checked ? 'ACTIVE' : 'INACTIVE');
    return classStatus;
  };

  const handleLevelName = (e) => {
    const pattern = /[^a-zA-Z0-9 ]/;
    const match = pattern.test(getFieldValue('name'));
    if (match) {
      setNameError('Class level name cannot include symbols');
      e.target.value = e.target.value.replace(pattern, '');
    } else {
      setNameError('');
    }
  };

  const handleShortName = (e) => {
    const shortName = getFieldValue('short_name');
    if (shortName.length > 8) {
      setShortNameError('Class short name should not be more than 8 characters');
      return;
    } else {
      setShortNameError('');
    }
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const handleClassCreation = () => {
    let data;
    validateFields((err, values) => {
      if (!err) {
        if (edit) {
          data = {
            ...editData,
            name: values.name,
            short_name: values.short_name,
            active_status: classStatus,
            early_years: earlyYears,
          };
          return editClassLevel(data);
        } else if (
          listOfClassLevelsWithArms?.find(
            ({ name }) => name.toLowerCase() === values.name.toLowerCase(),
          )
        ) {
          return Notify(`A Level already exists with the name ${values.name}`, {
            status: 'error',
          });
        } else if (
          listOfClassLevelsWithArms?.find(
            ({ short_name }) => short_name.toLowerCase() === values.short_name.toLowerCase(),
          )
        ) {
          return Notify(`A Level already exists with the short name ${values.short_name}`, {
            status: 'error',
          });
        } else {
          data = {
            name: values.name,
            short_name: values.short_name,
            class_order: classLevelsList?.length ? classLevelsList?.length + 1 : 1,
            active_status: 'ACTIVE',
            early_years: earlyYears,
            callback: () => CheckIfFromOnboarding('CLASS_LEVEL'),
          };
          createClassLevel(data);
        }
      }
    });
  };
  const width = useBreakpointValue({ base: '90%', md: '30vw' });
  return (
    <Modal open={open} onClose={onClose} center>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px" error={errors}>
          <Text size={Theme.H6}>{edit ? 'Edit Class Level' : 'Create Class Level'}</Text>
        </Box>
        <Box pad="10px 30px">
          <Box>
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter level name"
                label="Level Name"
                required
                spaceBottom="8px"
                error={
                  nameError
                    ? nameError
                    : (errors = getFieldError('name') ? 'Class level name is required' : null)
                }
                {...getFieldProps('name', {
                  initialValue: editData.name || '',
                  onChange: (e) => {
                    handleLevelName(e);
                  },
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="22px 0 8px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter Short Name, eg: Nur 1, Pry 1 or Js 1"
                label="Level Short Name"
                spaceBottom="10px"
                required
                error={
                  shortNameError
                    ? shortNameError
                    : (errors = getFieldError('short_name') ? 'Short Name is required' : null)
                }
                {...getFieldProps('short_name', {
                  initialValue: editData.short_name || '',
                  onChange: (e) => {
                    handleShortName(e);
                  },
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="22px 0 8px 0">
              <Select
                required
                label="Level Type"
                options={options}
                value={selected}
                onChange={(e) => {
                  setEarlyYears(e.value);
                  setSelected(e);
                }}
                elevate="high"
              />
            </Box>
            {/* <Box pad="22px 0">
              <Select
                width="100%"
                placeholder="Select level Order"
                label="Level Order (used for promotion)"
                required
                style={{ width: "100%" }}
                options={filteredOrders.map((order) => {
                  return {
                    label: order.label,
                    value: order.value,
                  };
                })}
                error={
                  (errors = getFieldError("level_order")
                    ? "level order is required"
                    : null)
                }
                {...getFieldProps("level_order", {
                  initialValue: edit
                    ? {
                        label: `${editData.class_order}`,
                        value: `${editData.class_order}`,
                      }
                    : {
                        label: `${listOfClassLevelsWithArms?.length + 1}`,
                        value: `${listOfClassLevelsWithArms?.length + 1}`,
                      },
                  rules: [{ required: true }],
                })}
              />
            </Box> */}

            {edit ? (
              <Box pad="12px 0">
                <Switch
                  label="Activate Class Level"
                  onChange={(e) => handleSwitch(e)}
                  block
                  checked={classStatus === 'ACTIVE'}
                />
              </Box>
            ) : (
              ''
            )}
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              onClick={onClose}
              spaceRight
            >
              Cancel
            </Button>
            <Button progress={buttonLoading} width={100} onClick={() => handleClassCreation()}>
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(CreateClassLevel);
