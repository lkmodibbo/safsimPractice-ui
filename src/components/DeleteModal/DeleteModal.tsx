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
import DeleteSVG from 'assets/delet-svg.svg';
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
  onDelete: (data?: any) => void;
  title: string;
  description: string;
  deleteText?: string;
  iconColor?: string;
  buttonColor?: string;
}

const DeleteModal = ({
  onClose,
  isOpen,
  title,
  description,
  isLoading,
  onDelete,
  deleteText,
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
            <Box>
              <img src={DeleteSVG} />
            </Box>
            <Text size={Theme.H5} style={{ fontWeight: '600' }}>
              {title}
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              {description}
            </Text>
          </Grid>
        </Box>
        {/* <Box pad="20px 30px 10px 30px">
          <h1>{title}</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="20% 80%">
            <I style={{ color: iconColor || '#ea2a8a' }} className="saf-flag"></I>
            <p>{description}</p>
          </Grid>
        </Box> */}
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              progress={isLoading}
              disabled={isLoading}
              color={buttonColor || Theme.PrimaryRed}
              onClick={() => onDelete()}
            >
              Yes, {deleteText || 'Delete'}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteModal;
