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
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

type DeleteModalProps = {
  close: (val: boolean) => void;
  open: boolean;
  loading: boolean;
  data: any;
  deleteRating: (id: string, forceDelete: boolean) => void;
};

const DeleteRatingModal = ({ close, open, loading, data, deleteRating }: DeleteModalProps) => {
  const { trait_rating } = data;
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Grid default="1fr" alignItems="center">
            <Box>
              <img src={DeleteSVG} />
            </Box>
            <Text size={Theme.H5} style={{ fontWeight: '600' }}>
              Delete Rating
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              This action would delete{' '}
              <strong>
                <b>{trait_rating?.rating_name}</b>
              </strong>{' '}
              from the system. <br />
              Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            {width === '90%' ? (
              <Grid sm="1fr 1fr">
                <Button
                  pale
                  onClick={close}
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                  style={{ width: '100%' }}
                >
                  Cancel
                </Button>
                <Button
                  progress={loading}
                  color={Theme.PrimaryRed}
                  onClick={() => deleteRating(trait_rating?.id, true)}
                  style={{ width: '100%' }}
                >
                  Yes, Delete Rating
                </Button>
              </Grid>
            ) : (
              <>
                <Button
                  pale
                  onClick={close}
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                >
                  Cancel
                </Button>
                <Button
                  progress={loading}
                  color={Theme.PrimaryRed}
                  onClick={() => deleteRating(trait_rating?.id, true)}
                >
                  Yes, Delete Rating
                </Button>
              </>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteRatingModal;
