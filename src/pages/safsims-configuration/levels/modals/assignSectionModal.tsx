import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ClassLevelDto, SectionDto } from 'generated';
import { createForm } from 'rc-form';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useAssignSection from '../hooks/useAssignSection';

type ModalProps = {
  open: boolean;
  close: () => void;
  form: any;
  sections: SectionDto[];
  levelData: ClassLevelDto;
  fetchClassLevel: () => void;
};

const AssignSectionModal = ({
  open,
  close,
  form,
  sections,
  levelData,
  fetchClassLevel,
}: ModalProps) => {
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const onClose = () => {
    close();
    resetFields();
  };

  const { assignLeveltoSection, loading } = useAssignSection();

  const handleAssignSection = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          classLevelId: levelData?.id as string,
          sectionId: values.section?.value,
        };

        assignLeveltoSection(data, onSuccess);
      }
    });
  };

  const onSuccess = () => {
    onClose();
    fetchClassLevel();
  };

  const width = useBreakpointValue({ base: '90%', md: '45vw' });

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box
          background="#F7F9FC"
          pad="40px"
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
          }}
        >
          <Box pad="0 0 30px">
            <Text size={Theme.H5}>Assign Section to Class level</Text>
          </Box>
          <>
            <Box>
              <Text block size="11px">
                {`Select a section to assign ${levelData?.name} to`}
              </Text>
              <Spacer />
              <Box style={{ borderBottom: '1px solid #d1d1d1' }} />
            </Box>
            <Box margin="20px 0 0">
              <Grid default="minmax(auto, 400px) auto" gap="30px" alignItems="center">
                <Select
                  style={{ width: '100%' }}
                  options={sections?.map((section) => {
                    return {
                      label: section?.title,
                      value: section?.id,
                    };
                  })}
                  label={<Text size="9px">Select Section</Text>}
                  spaceTop
                  error={getFieldError('section') ? 'Please select a section' : null}
                  {...getFieldProps('section', {
                    initialValue: [],
                    rules: [{ required: true }],
                  })}
                />
              </Grid>
            </Box>
          </>
        </Box>

        <ModalFooter>
          <Box Box pad="20px" align="right">
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              <Text>Cancel</Text>
            </Button>
            <Button onClick={handleAssignSection} progress={loading} disabled={loading}>
              <Text>Assign Section</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AssignSectionModal);
