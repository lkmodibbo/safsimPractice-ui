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
import { Theme } from 'config/theme';
import { StudentCurrentDocumentType } from '../student-interfaces';
import { I } from '../styles';

type Props = {
  close(): void;
  open: boolean;
  isLoading: boolean;
  deleteDocument: (id: string, doc: StudentCurrentDocumentType) => void;
  currentDocument: StudentCurrentDocumentType;
};

const DeleteDocModal = ({ close, open, isLoading, deleteDocument, currentDocument }: Props) => {
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="500px">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <Text bold size="18px">
            Delete Document
          </Text>
        </Box>
        <Box pad="30px">
          <Grid default="max-content auto">
            <I className="saf-trash"></I>
            <p>
              This action would delete the document with name:{' '}
              <strong>{currentDocument.document_name}</strong> from the system. Are you sure you
              want to carry on?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={isLoading} color={Theme.PrimaryRed} onClick={deleteDocument}>
              Yes, Delete Document
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteDocModal;
