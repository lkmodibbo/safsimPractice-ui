import {
  Box,
  Button,
  Checkbox,
  Input,
  Modal,
  ModalBody,
  ModalFooter,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { CreateEvaluatorRoleRequest, EvaluatorRoleDto } from 'generated';
import { FormComponentProps, createForm } from 'rc-form';
import { useEffect, useState } from 'react';

type RoleModalProps = {
  isOpen: boolean;
  isEdit?: boolean;
  editData?: EvaluatorRoleDto;
  width?: string;
  onClose: (data?: any) => void;
  editEvaluatorRole?: (data?: CreateEvaluatorRoleRequest, callback?: () => void) => void;
  createEvaluatorRole: (data?: CreateEvaluatorRoleRequest, callback?: () => void) => void;
} & FormComponentProps;

const AddRoleModal: React.FC<RoleModalProps> = ({
  onClose,
  isOpen,
  createEvaluatorRole,
  editEvaluatorRole,
  width,
  isEdit,
  editData,
  form,
}) => {
  const [roleTitle, setRoleTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);
  const [isCreateAnother, setIsCreateAnother] = useState<boolean>(false);

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const handleSaveAndCreateAnother = (event: React.ChangeEvent<HTMLInputElement>) => {
    event.stopPropagation();
    const val = (event.target as HTMLInputElement).checked;
    setIsCreateAnother(() => val);
  };

  const handleAddRole = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          description: description,
          title: roleTitle,
        };
        if (!isEdit) {
          setButtonLoading(true);
          createEvaluatorRole(data, () => {
            if (!isCreateAnother) {
              handleOnClose();
            } else {
              setRoleTitle('');
              setDescription('');
              resetFields();
            }
            setButtonLoading(false);
          });
        } else {
          const newData = {
            ...data,
            id: editData.id,
          };
          setButtonLoading(true);
          editEvaluatorRole?.(newData, () => {
            if (!isCreateAnother) {
              handleOnClose();
            }
            setButtonLoading(false);
          });
        }
      }
    });
  };

  const handleOnClose = () => {
    setRoleTitle(() => '');
    setDescription(() => '');
    resetFields();
    onClose?.();
  };

  useEffect(() => {
    if (isEdit) {
      setRoleTitle(() => editData.title);
      setDescription(() => editData.description);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit]);

  let errors;
  return (
    <Modal onClose={onClose} open={isOpen}>
      <ModalBody width={width}>
        <Box pad="20px 30px 10px 30px">
          <Text bold>{!isEdit ? 'Add Evaluator Role' : 'Edit Evaluator Role'}</Text>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Box pad="32px 0" style={{ display: 'flex', flexDirection: 'column' }}>
            <Box pad="20px 0">
              <Input
                placeholder="Enter Role Title"
                required
                label="Role Title"
                width="80%"
                error={(errors = getFieldError('role_title') ? 'Role Title is required' : null)}
                {...getFieldProps('role_title', {
                  onChange: (e) => setRoleTitle(e.target.value),
                  initialValue: roleTitle || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="20px 0">
              <TextArea
                label="Description"
                placeholder="Describe what this role does"
                required
                width="100%"
                height="100px"
                error={(errors = getFieldError('description') ? 'Description is required' : null)}
                {...getFieldProps('description', {
                  onChange: (e) => setDescription(e.target.value),
                  initialValue: description || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
          </Box>
        </Box>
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
              <Button disabled={buttonLoading} progress={buttonLoading} onClick={handleAddRole}>
                {!isEdit ? 'Add Role' : 'Update Role'}
              </Button>
            </Box>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AddRoleModal);
