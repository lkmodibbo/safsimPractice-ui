import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Switch,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const CreateArm = ({
  close,
  buttonLoading,
  open,
  editArmEffect,
  form,
  editArm,
  createArm,
  classArmData,
  resetModal,
  modal,
  allArms,
}) => {
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;
  const [armStatus, setArmStatus] = useState(classArmData.active_status ? 'ACTIVE' : 'INACTIVE');

  let errors;

  useEffect(() => {
    if (classArmData.active_status) {
      setArmStatus(classArmData.active_status);
    }
  }, [classArmData.active_status]);

  const onClose = () => {
    close();
    resetFields();
    resetModal();
  };

  useEffect(() => {
    if (modal === false) {
      resetFields();
    }
  }, [modal]);

  const handleSwitch = (e) => {
    setArmStatus(e.target.checked ? 'ACTIVE' : 'INACTIVE');
    return armStatus;
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const handleSubmit = () => {
    let data;
    validateFields((err, values) => {
      if (!err) {
        if (allArms.find(({ arm_name }) => arm_name.toLowerCase() === values.name.toLowerCase())) {
          Notify(`An Arm already exists with the name ${values.name}`, { status: 'error' });
        } else if (editArm) {
          data = {
            ...classArmData,
            name: values.name,
            active_status: armStatus,
          };
          editArmEffect(data);
        } else {
          data = {
            name: values.name,
            active_status: 'ACTIVE',
          };
          createArm(data);
        }
      }
    });
  };
  const width = useBreakpointValue({ base: '90%', md: '60vw', lg: '30vw' });
  return (
    <Modal open={open} onClose={onClose} center>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px" error={errors}>
          <Text bold size={Theme.H6}>
            {editArm ? 'Edit Arm' : 'Add Arm'}
          </Text>
        </Box>
        <Box pad="10px 30px">
          <Box pad="22px 0">
            <PrimaryInput
              width="100%"
              placeholder="Enter arm name e.g A, Gold, Science"
              label="Arm Name"
              required
              error={(errors = getFieldError('name') ? 'Arm name is required' : null)}
              {...getFieldProps('name', {
                initialValue: classArmData.name ?? '',
                rules: [{ required: true }],
              })}
            />
          </Box>

          {editArm && (
            <Box pad="12px 0">
              <Switch
                label="Activate Arm"
                onChange={(e) => handleSwitch(e)}
                block
                checked={armStatus === 'ACTIVE'}
              />
            </Box>
          )}
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              iconfontColor={Theme.PrimaryGrey}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button onClick={() => handleSubmit()} progress={buttonLoading}>
              Save Arm
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(CreateArm);
