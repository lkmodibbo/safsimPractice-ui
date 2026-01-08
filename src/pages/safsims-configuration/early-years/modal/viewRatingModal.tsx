import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { IRatingData } from '../interfaces';

type ViewRatingsProps = {
  open: boolean;
  onClose: (val: boolean) => void;
  ratingData: IRatingData;
};

const ViewRatingsModal = ({ open, onClose, ratingData }: ViewRatingsProps) => {
  const { trait_rating, trait_rating_definitions } = ratingData;
  const width = useBreakpointValue({ base: '90%', md: '60vw' });
  return (
    <Modal open={open} onClose={onClose} center={false}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}> &times; </ModalClose>
        <Box pad="30px">
          <Text bold size="20px">
            Rating Details
          </Text>

          <Box margin="40px 0 0">
            <Text block color={Theme.PrimaryGrey}>
              Rating Name:{' '}
            </Text>
            <Text bold block size="18px" style={{ margin: '5px 0 0 0' }}>
              {trait_rating?.rating_name}
            </Text>
          </Box>

          <Spacer space="15px" />

          <Box>
            <Table striped cellPad="12px 15px">
              <table>
                <thead>
                  <tr>
                    <th>Rating</th>
                    <th>Remark</th>
                  </tr>
                </thead>
                <tbody>
                  {trait_rating_definitions
                    ?.sort((a, b) => {
                      return a.rating_order - b.rating_order;
                    })
                    .map((elem, index) => {
                      return (
                        <tr key={index}>
                          <td>
                            <Text>{elem.rating}</Text>
                          </td>
                          <td>
                            <Text>{elem.comment}</Text>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </Table>
          </Box>
        </Box>
        <ModalFooter>
          <Box align="right" pad="30px">
            <Button
              pale
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              onClick={onClose}
              spaceRight
            >
              Cancel
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ViewRatingsModal;
