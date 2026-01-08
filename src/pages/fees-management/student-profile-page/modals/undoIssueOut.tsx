import { Box, Button, Modal, ModalBody, ModalFooter, Spacer, Text } from '@flexisaf/flexibull2';
import UndoSVG from 'assets/undo-issue-out.svg';
import { Theme } from 'config/theme';

const UndoIssueOut = ({ open, close, buttonLoading, submit }) => {
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="500px">
        <Box pad="50px 20px" align="center">
          <img src={UndoSVG} />
          <Spacer space={30} />
          <Text bold block size={Theme.H6}>
            Undo collected item
          </Text>
          <Spacer />
          <Text size={Theme.Paragraph}>Are you sure you want to undo this issued out item?</Text>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              spaceRight
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={close}
            >
              <Text>Cancel</Text>
            </Button>
            <Button onClick={submit} progress={buttonLoading} color={Theme.PrimaryFontColor}>
              <Text>Yes, undo</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default UndoIssueOut;
