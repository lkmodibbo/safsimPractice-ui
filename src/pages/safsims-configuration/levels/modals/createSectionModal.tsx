import { Box, Button, Modal, ModalBody, ModalClose, ModalFooter, Text } from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import { SectionDto } from 'generated';
import { createForm } from 'rc-form';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useCreateSection from '../hooks/useCreateSection';
import useUpdateSection from '../hooks/useUpdateSection';

type ModalProps = {
  open: boolean;
  close: () => void;
  form: any;
  isEdit: boolean;
  sectionData: SectionDto;
  refetchSections: () => void;
};

const CreateSectionModal = ({
  open,
  close,
  form,
  isEdit,
  refetchSections,
  sectionData,
}: ModalProps) => {
  const { getFieldProps, getFieldError, validateFields, resetFields, getFieldValue } = form;

  const onClose = () => {
    close();
    resetFields();
  };

  const { createLevelSection, loading: buttonLoading } = useCreateSection();
  const { updateLevelSection, loading: updateButtonLoading } = useUpdateSection();

  const onSuccess = () => {
    onClose();
    refetchSections();
  };

  const handleCreateSection = () => {
    validateFields((err, values) => {
      if (!err) {
        if (isEdit) {
          const data = {
            ...sectionData,
            title: values.section_name,
            description: values.description,
          };
          updateLevelSection(data, onSuccess);
        } else {
          const data = {
            title: values.section_name,
            description: values.description || '',
          };
          createLevelSection(data, onSuccess);
        }
      }
    });
  };

  const width = useBreakpointValue({ base: '90%', md: '30vw' });

  let errors;

  return (
    <Modal open={open} onClose={onClose} center>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px" error={errors}>
          <Text size={Theme.H6}>{isEdit ? 'Edit Level Section' : 'Create Level Section'}</Text>
        </Box>
        <Box pad="10px 30px">
          <Box pad="22px 0">
            <PrimaryInput
              width="100%"
              placeholder="e.g Senior secondary"
              label="Title"
              required
              spaceBottom="8px"
              error={getFieldError('section_name') ? 'Class level name is required' : null}
              {...getFieldProps('section_name', {
                initialValue: sectionData ? sectionData?.title : '',
                rules: [{ required: true }],
              })}
            />
          </Box>
          <Box pad="22px 0 8px 0">
            <PrimaryInput
              width="100%"
              placeholder="Enter comment"
              label="Description"
              spaceBottom="10px"
              error={getFieldError('description') ? 'Description is required' : null}
              {...getFieldProps('description', {
                initialValue: sectionData ? sectionData?.description : '',
              })}
            />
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
            <Button
              progress={buttonLoading || updateButtonLoading}
              disabled={buttonLoading || updateButtonLoading}
              width={100}
              onClick={() => handleCreateSection()}
            >
              Submit
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(CreateSectionModal);
