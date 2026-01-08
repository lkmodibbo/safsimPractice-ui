import {
  Box,
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ClassArmEvaluatorDto, ClassInformationDto, EvaluatorRoleDto, StaffDto } from 'generated';
import { Img } from 'pages/staff-management/styles';
import { FormComponentProps, createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { nameOrder } from 'utils/utils';

type SelectedStaffDto = {
  staff_id: string;
  staff_name: string;
  staff_image: string;
  role_id: string;
  role_title: string;
};

type RoleAssignmentModalProps = {
  isOpen: boolean;
  width?: string;
  staffs?: StaffDto[];
  roles?: EvaluatorRoleDto[];
  isEdit?: boolean;
  editData?: EvaluatorRoleDto | null;
  onClose: (data?: any) => void;
  assignEvaluatorRole: (data?: any[], callback?: () => void) => void;
  editAssignedEvaluatorRole: (data?: EvaluatorRoleDto, callback?: () => void) => void;
  classInfo: ClassInformationDto;
} & FormComponentProps;

const AssignEvaluatorRoleModal: React.FC<RoleAssignmentModalProps> = ({
  onClose,
  isOpen,
  width,
  assignEvaluatorRole,
  editAssignedEvaluatorRole,
  staffs,
  roles,
  isEdit,
  editData,
  form,
  classInfo,
}) => {
  const [staff, setStaff] = useState<StaffDto | null>(null);
  const [role, setRole] = useState<EvaluatorRoleDto | null>(null);
  const [selectedStaffs, setSelectedStaffs] = useState<SelectedStaffDto[]>([]);
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);
  const [isCreateAnother, setIsCreateAnother] = useState<boolean>(false);
  const [updatedData, setUpdatedData] = useState<ClassArmEvaluatorDto | null>(editData || null);

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const handleSaveAndCreateAnother = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = (event.target as HTMLInputElement).checked;
    setIsCreateAnother(() => val);
  };

  const handleSelectedStaff = (val: any) => {
    setStaff(() => val.staff);
  };

  const handleSelectedRole = (val: any) => {
    setRole(() => val.role);
  };

  const handleAddSelected = () => {
    validateFields((err, values) => {
      if (!err) {
        const isSelected = selectedStaffs.filter((selected) => {
          return selected.role_id === role?.id;
        }).length;
        if (!isSelected) {
          setSelectedStaffs((prev) => [
            ...prev,
            {
              staff_id: staff?.id || '',
              staff_name: nameOrder({ data: staff }) || '',
              staff_image: staff?.profile_pic || '',
              role_id: role?.id || '',
              role_title: role?.title || '',
            },
          ]);
          resetFields();
        }
      }
    });
  };

  const handleRemoveSelected = (i: number) => {
    setSelectedStaffs((prev) => prev.filter((staff, index: number) => index !== i));
  };

  const handleAssignEvaluatorRole = () => {
    if (selectedStaffs.length === 0 && !isEdit) {
      Notify('Sorry, no staff selected', { status: 'error', position: 'top-right' });
      return false;
    }
    setButtonLoading(true);

    const payload = selectedStaffs.map((item) => ({
      arm_id: classInfo?.arm?.id as string,
      class_level_id: classInfo?.class_level?.id as string,
      term_id: classInfo?.term?.term_id as string,
      evaluator_role_id: item.role_id as string,
      staff_id: item.staff_id as string,
    }));

    if (!isEdit) {
      const createCallback = () => {
        setButtonLoading(false);
        setSelectedStaffs([]);
        setStaff(null);
        setRole(null);
        if (!isCreateAnother) {
          onClose?.();
        }
      };

      assignEvaluatorRole(payload, createCallback);
    } else {
      const editPayload = {
        arm_id: classInfo?.arm?.id as string,
        class_level_id: classInfo?.class_level?.id as string,
        new_evaluator_role_id: role?.id,
        old_evaluator_role_id: updatedData?.evaluator_role_id,
        staff_id: updatedData?.staff_id,
        term_id: classInfo?.term?.term_id as string,
      };
      editAssignedEvaluatorRole(editPayload, () => {
        onClose?.();
        resetFields();
        setButtonLoading(false);
        setRole(null);
      });
    }
  };

  const handleOnClose = () => {
    resetFields();
    onClose?.();
  };

  useEffect(() => {
    setUpdatedData(() => editData);
  }, [isEdit, editData]);

  let errors;
  return (
    <Modal onClose={onClose} open={isOpen} bgColor={Theme.PrimaryWhite}>
      <ModalBody width={width} bgColor={Theme.PrimaryWhite}>
        <ModalClose onClick={onClose}> &times; </ModalClose>
        <Box pad="30px 30px">
          <Text size={Theme.H6} bold>
            {!isEdit ? 'Add Evaluator' : 'Update Evaluator Role'}
          </Text>
        </Box>
        {!isEdit ? (
          <Box pad="10px 30px">
            <Box pad="20px 0">
              <Box style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <Select
                  style={{ width: '50%' }}
                  placeholder="Select staff"
                  label={<Text size="10px">Staff</Text>}
                  options={staffs.map((item: StaffDto) => {
                    const name = nameOrder({ data: item });
                    const staffId = item.staff_id;
                    const id = item.id;
                    return {
                      label: `${name} ${staffId}`,
                      value: `${id}`,
                      staff: item,
                    };
                  })}
                  required
                  error={(errors = getFieldError('staff_id') ? 'Staff is required' : null)}
                  {...getFieldProps('staff_id', {
                    onChange: (e) => handleSelectedStaff(e),
                    initialValue: staff?.id || '',
                    rules: [{ required: true }],
                  })}
                />
                <Select
                  style={{ width: '35%' }}
                  placeholder="Select role"
                  label={<Text size="10px">Evaluator Role</Text>}
                  options={roles.map((item: EvaluatorRoleDto) => {
                    return {
                      label: `${item.title}`,
                      value: `${item.id}`,
                      role: item,
                    };
                  })}
                  required
                  error={(errors = getFieldError('role_id') ? 'Role is required' : null)}
                  {...getFieldProps('role_id', {
                    onChange: (e) => handleSelectedRole(e),
                    initialValue: role?.id || '',
                    rules: [{ required: true }],
                  })}
                />
                <Button disabled={buttonLoading} onClick={handleAddSelected}>
                  Add
                </Button>
              </Box>
            </Box>
            <Box pad="20px 0">
              <Text block style={{ fontSize: Theme.H6 }}>
                Selected staff and roles
              </Text>
              <Text block style={{ fontSize: Theme.Paragraph, color: Theme.PrimaryGrey }}>
                A list of selected staff and their role waiting to be saved to the system
              </Text>
              <Table cellPad="5px 10px">
                <table>
                  <tbody>
                    {selectedStaffs.map((item, index) => {
                      return (
                        <tr key={index}>
                          <td width={60}>
                            <Img src={item.staff_image} width="25px" height="25px" />
                          </td>
                          <td>{item.staff_name}</td>
                          <td>{item.role_title}</td>
                          <td>
                            <Box align="right">
                              <i
                                className="saf-trash"
                                style={{
                                  color: Theme.PrimaryRed,
                                  fontSize: '18px',
                                  cursor: 'pointer',
                                }}
                                onClick={() => handleRemoveSelected(index)}
                              ></i>
                            </Box>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Table>
            </Box>
          </Box>
        ) : (
          <Box pad="40px 30px">
            <Select
              style={{ width: '98%' }}
              placeholder="Select role"
              label={<Text size="10px">Evaluator Role</Text>}
              options={roles.map((item: EvaluatorRoleDto) => {
                return {
                  label: `${item.title}`,
                  value: `${item.id}`,
                  role: item,
                };
              })}
              required
              error={(errors = getFieldError('role_id') ? 'Role is required' : null)}
              {...getFieldProps('role_id', {
                onChange: (e) => handleSelectedRole(e),
                initialValue: role?.id || '',
                rules: [{ required: true }],
              })}
            />
          </Box>
        )}

        <ModalFooter>
          <Box
            pad="10px 20px"
            style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}
          >
            {isEdit ? (
              <Box />
            ) : (
              <Checkbox
                label="Save and create another"
                size="18px"
                checked={isCreateAnother}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleSaveAndCreateAnother(e)}
              />
            )}
            <Box style={{ display: 'flex', gap: '10px' }}>
              <Button
                pale
                onClick={handleOnClose}
                color={Theme.PrimaryBorderColor}
                fontColor={Theme.PrimaryGrey}
              >
                Cancel
              </Button>
              <Button
                disabled={buttonLoading}
                progress={buttonLoading}
                onClick={handleAssignEvaluatorRole}
              >
                {!isEdit ? 'Save' : 'Update'}
              </Button>
            </Box>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AssignEvaluatorRoleModal);
