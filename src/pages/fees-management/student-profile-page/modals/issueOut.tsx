import { Box, Button, Modal, ModalBody, ModalFooter, Spacer, Text } from '@flexisaf/flexibull2';
import IssueOutSVG from 'assets/issue-out.svg';
import { Theme } from 'config/theme';

const IssueOut = ({ open, close, buttonLoading, submit }) => {
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="500px">
        <Box pad="50px 20px" align="center">
          <img src={IssueOutSVG} />
          <Spacer space={30} />
          <Text bold block size={Theme.H6}>
            Ready for collecting
          </Text>
          <Spacer />
          <Text size={Theme.Paragraph}>
            Are you sure your want to issue out the item for collection?
          </Text>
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
            <Button onClick={submit} progress={buttonLoading}>
              <Text>Yes, issue out</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default IssueOut;
