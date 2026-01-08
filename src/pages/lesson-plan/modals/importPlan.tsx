import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';

interface IProps {
  open: boolean;
  onClose: () => void;
  form: any;
  importAction?: (id: string) => void;
}

const ImportLessonPlanModal = ({ open, onClose }: IProps) => {
  return (
    <>
      <Modal open={open} onClose={onClose}>
        <ModalBody width="40vw">
          <ModalClose onClick={onClose}> &times; </ModalClose>
          <Box round pad="28px" background="#fff">
            <Box margin="0 0 20px 0">
              <Text block size={Theme.H6}>
                Import Lesson Plan
              </Text>
              <Spacer space={40} />
              <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                Search for lesson plan you want to import.
              </Text>
              <Spacer space={10} />
              <Select placeholder="Search Lesson Plans" block spaceTop spaceBottom />
            </Box>
          </Box>
          <ModalFooter>
            <Box align="right" pad="28px">
              <Button disabled spaceLeft spaceRight>
                Import
              </Button>
              <Button
                pale
                spaceRight
                color={Theme.PrimaryFontColor}
                fontColor={Theme.PrimaryFontColor}
                onClick={onClose}
              >
                Cancel
              </Button>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </>
  );
};

export default createForm()(ImportLessonPlanModal);
