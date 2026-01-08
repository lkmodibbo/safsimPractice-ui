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
import DeleteSVG from 'assets/delete-term.svg';
import { Theme } from 'config/theme';
import { BulkTermSchoolFeesCheckoutResponse, StudentPaymentTermBreakdown } from 'generated';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

type DeleteTermProps = {
  close: () => void;
  open: boolean;
  removeTerm: (studentId: string | undefined, termId: string | undefined) => void;
  child: BulkTermSchoolFeesCheckoutResponse;
  term: StudentPaymentTermBreakdown;
};

const DeleteTermModal = ({ close, open, removeTerm, child, term }: DeleteTermProps) => {
  const width = useBreakpointValue({ base: '90%', md: '30vw' });

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>

        <Box pad="80px 60px 40px" align="center">
          <Grid default="1fr">
            <Box style={{ display: 'flex', justifyContent: 'center' }}>
              <img src={DeleteSVG} />
            </Box>
            <Box>
              <h1 style={{ fontWeight: 'bold' }}>Delete Term</h1>
            </Box>
            <Text style={{ lineHeight: '2' }}>
              This action will remove{' '}
              <span
                style={{ fontWeight: 'bold' }}
              >{`${term?.term?.session?.name} / ${term?.term?.school_term_definition?.name} for ${child?.student_info?.full_name}`}</span>{' '}
              from your payment slip, are you sure you want to continue?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>

            <Button
              color={Theme.PrimaryRed}
              onClick={() => {
                removeTerm(child?.student_info?.id, term?.term?.term_id);
                close();
              }}
            >
              Yes, delete term
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteTermModal;
