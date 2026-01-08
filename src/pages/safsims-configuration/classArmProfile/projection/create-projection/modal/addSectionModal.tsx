import {
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { CreateWeeklyAssessmentRequest, SubjectDto, WeeklyAssessmentDto } from 'generated';
import { useAssessmentSection } from 'pages/safsims-configuration/classArmProfile/hooks/useAssessmentSection';
import { createForm } from 'rc-form';
import { useCallback } from 'react';

interface IProps {
  open: string | boolean;
  close: () => void;
  form: any;
  subject: SubjectDto;
  callback?: any;
  classLevelId: string;
  activeSection: WeeklyAssessmentDto;
  count: number;
}

const AddSectionModal = ({
  open,
  close,
  form,
  subject,
  callback,
  activeSection,
  classLevelId,
  count,
}: IProps) => {
  const isEditMode = open === 'EDIT';
  const {
    getFieldProps,
    getFieldError,
    validateFields,
    setFieldsValue,
    resetFields,
    getFieldValue,
  } = form;

  const { postAssessmentSection, putAssessmentSection, loadingSave } = useAssessmentSection();

  const onSubmit = async () => {
    validateFields(async (error, values) => {
      if (!error) {
        const payload = {
          title: values?.title,
          subject_id: subject?.id,
          class_level_id: classLevelId,
          order: isEditMode ? activeSection?.order : count,
        } as CreateWeeklyAssessmentRequest;

        if (isEditMode && activeSection?.id) {
          const editAction = await putAssessmentSection(payload, activeSection?.id);
          if (editAction?.success) {
            callback();
            onClose();
          }
        } else {
          const createAction = await postAssessmentSection(payload);
          if (createAction?.success) {
            callback();
            onClose();
          }
        }
      }
    });
  };

  const onClose = useCallback(() => {
    resetFields();
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [close]);

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="30vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box round pad="28px" background="#fff">
          <Text size="18px"> {isEditMode ? 'Edit' : 'Add'} Section</Text>

          <Box pad="30px 0 0 0">
            <Box pad="20px 0">
              <Input
                placeholder="Enter title here"
                label="Section Title"
                block
                error={getFieldError(`title`) ? 'Title is required' : null}
                {...getFieldProps(`title`, {
                  rules: [{ required: true }],
                  initialValue: isEditMode ? activeSection?.title : null,
                })}
              />
            </Box>
          </Box>
        </Box>
        <ModalFooter>
          <Box align="right" margin="0px 0 0" pad="20px 30px" background="#fff">
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              Cancel
            </Button>
            <Button disabled={loadingSave} loading={loadingSave} onClick={onSubmit}>
              Submit
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AddSectionModal);
