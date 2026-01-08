import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import WarningSVG from 'assets/warning-svg.svg';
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
  title: string;
  assessment: string;
  description?: string;
  confirmText?: string;
  iconColor?: string;
  buttonColor?: string;
}

const ConfirmModal = ({
  onClose,
  isOpen,
  title,
  assessment,
  description,
  isLoading,
  onSubmit,
  confirmText,
  iconColor,
  buttonColor,
}: IProps) => {
  return (
    <Modal onClose={onClose} open={isOpen}>
      <ModalBody width="35vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Grid default="1fr" alignItems="center">
            <Box style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
              <img src={WarningSVG} />
            </Box>
            <Text size={Theme.H5} style={{ fontWeight: '600' }}>
              {title}
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              <Text size={Theme.H5}>{assessment}</Text>{' '}
              {description ??
                'already has existing scores, this action will overwrite the data. Are you sure you want to continue?'}
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              progress={isLoading}
              disabled={isLoading}
              color={buttonColor || '#EF7E23'}
              onClick={() => onSubmit()}
            >
              Yes, {confirmText || 'Continue Importing'}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ConfirmModal;
