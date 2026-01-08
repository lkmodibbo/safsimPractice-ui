import {
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { NakedTable } from 'components/StyledTable';
import { Theme } from 'config/theme';

type Props = {
  open: boolean;
  close(): void;
};

const EditSkillGroup = ({ open, close }: Props) => {
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="55vw">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box pad="30px 30px 15px">
          <Text size="20px">Edit Skill Group</Text>
          <Box margin="30px 0 0 0 ">
            <Input
              label="Skill Group Name"
              desc="Enter the name of the skill group you want"
              placeholder="e.g Primary skill"
              width="300px"
              spaceTop="40px"
              spaceBottom
            />
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px 30px">
            <Text block bold size="14px" style={{ marginBottom: '8px' }}>
              {' '}
              Skill List{' '}
            </Text>
            <Text size="10px"> Edit, delete and create new skill below </Text>
            <Spacer />

            <Spacer space="30px" />

            <Box>
              <NakedTable style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ width: '80%' }}>
                      <Input height="35px" placeholder="enter skill name" width="300px" />
                    </td>
                    <td>
                      <Button
                        color="rgba(0, 0, 0, 0)"
                        fontColor={Theme.PrimaryRed}
                        pad="0 10px"
                        height={25}
                        style={{ textAlign: 'center' }}
                        iconLeft={<i className="saf-trash" style={{ fontSize: '14px' }} />}
                      >
                        <Text>Delete</Text>
                      </Button>
                    </td>
                  </tr>
                  <Box margin="14px">
                    <Button color={Theme.PrimaryFontColor} height={32}>
                      Add another
                    </Button>
                  </Box>
                </tbody>
              </NakedTable>
            </Box>
          </Box>
          <Box pad="20px 30px" align="right">
            <Button pale spaceRight color={Theme.PrimaryGrey} fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button height={37}>Save</Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default EditSkillGroup;
