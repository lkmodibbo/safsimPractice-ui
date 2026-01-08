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
import { Fragment } from 'react';
import { FIX_ANY } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

interface IProps {
  close: () => void;
  open: boolean;
  termData: FIX_ANY;
  isLoading: boolean;
  deleteTerm: (id: string) => void;
}

const DeleteTerm = ({ close, open, termData, isLoading, deleteTerm }: IProps) => {
  const width = useBreakpointValue({ base: '90%', md: '40vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Delete Term</h1>
        </Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr" sm="1fr">
            <Text size={Theme.H3} color={Theme.PrimaryRed}>
              <i className="saf-flag"></i>
            </Text>
            <Text>
              This action would delete term with the name: <strong>{termData.name}</strong> from the
              system. Are you sure you want to carry on?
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
                  style={{ width: '100%' }}
                >
                  Cancel
                </Button>
                <Button
                  progress={isLoading}
                  color={Theme.PrimaryRed}
                  onClick={deleteTerm}
                  style={{ width: '100%' }}
                >
                  Yes, Delete this Term
                </Button>
              </Grid>
            ) : (
              <Fragment>
                <Button
                  pale
                  onClick={close}
                  Color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                >
                  Cancel
                </Button>
                <Button progress={isLoading} color={Theme.PrimaryRed} onClick={deleteTerm}>
                  Yes, Delete this Term
                </Button>
              </Fragment>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteTerm;
