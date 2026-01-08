import { Box, Button, Modal, ModalBody, ModalClose, Spacer, Text } from '@flexisaf/flexibull2';
import Submit from 'assets/submitting-paper.svg';
import { Theme } from 'config/theme';
import styled from 'styled-components';

const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

interface IProps {
  isOpen: boolean;
  onClose: (data?: any) => void;
  isLoading?: boolean;
  onSubmit: (data?: any) => void;
  notAttempted: number;
}

const ConfirmSubmitModal = ({ onClose, isOpen, isLoading, onSubmit, notAttempted }: IProps) => {
  return (
    <Modal onClose={onClose} open={isOpen}>
      <ModalBody width="35vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px" align="center">
          <img src={Submit} />
          <Box pad="20px 0">
            <Text bold block size="18px">
              Submitting Paper
            </Text>
            <Spacer />
            <Text>
              This action will submit your paper. You won't have access to make any changes to{' '}
              <br /> your answers afterwards.
            </Text>
          </Box>
          {notAttempted > 0 && (
            <>
              <Box
                style={{
                  borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                  borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                }}
                align="center"
                pad="15px 0"
              >
                <Text block size="14">
                  Unattempted questions
                </Text>
                <Text bold block size="24px">
                  {' '}
                  {`${notAttempted}`}{' '}
                </Text>
              </Box>
              {/* <span>
                You have <b></b> unattempted questions.
              </span> */}
            </>
          )}
        </Box>
        <Box align="center" pad="20px 0">
          <Button
            spaceRight
            pale
            onClick={onClose}
            color={Theme.PrimaryGrey}
            fontColor={Theme.PrimaryGrey}
          >
            Cancel
          </Button>
          <Button progress={isLoading} color={Theme.PrimaryOrange} onClick={() => onSubmit()}>
            Yes, Submit Paper
          </Button>
        </Box>
        {/* <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={isLoading} color={Theme.PrimaryGreen} onClick={() => onSubmit()}>
              Yes, Submit Paper
            </Button>
          </Box>
        </ModalFooter> */}
      </ModalBody>
    </Modal>
  );
};

export default ConfirmSubmitModal;
