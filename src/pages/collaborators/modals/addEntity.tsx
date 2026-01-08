import {
  Box,
  Button,
  Checkbox,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import { useCollaborator } from '../hooks/useCollaborator';

const AddEntity = ({ open, close, callBack }) => {
  const [title, setTitle] = useState('');
  const { loadingSave, saveCollaboratorPost } = useCollaborator();
  const [allowMulitipleSub, setAllowMulitipleSub] = useState(false);

  const onSubmit = async () => {
    if (title) {
      const { success } = await saveCollaboratorPost({
        title: title,
        allow_student_in_multiple_sub_collaborator: allowMulitipleSub,
      });
      if (success) {
        setTitle('');
        callBack();
      }
    } else {
      Notify(`Title is required`, { status: 'info' });
    }
  };

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="40%">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box>
          <Box pad="30px">
            <Text size={Theme.H6} style={{ fontWeight: '600' }}>
              {' '}
              Add Entity{' '}
            </Text>
          </Box>
          <Box pad="30px">
            <Input
              spaceBottom
              placeholder="Enter entity title"
              label="Entity Title"
              width="100%"
              value={title}
              onChange={(e) => setTitle(e?.target?.value)}
            />
            <Box
              margin="10px 0"
              pad="10px 5px"
              style={{ background: `${Theme.PrimaryBlue}30`, borderRadius: Theme.PrimaryRadius }}
            >
              <Checkbox
                label="Allow studnets to exist in mulitple sub-collaborator."
                checked={allowMulitipleSub}
                onClick={(e) => {
                  e.stopPropagation();
                  setAllowMulitipleSub(!allowMulitipleSub);
                }}
              />
            </Box>
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="15px 30px">
            <Grid default="max-content max-content" style={{ justifyContent: 'flex-end' }}>
              <Button
                pale
                onClick={close}
                color={Theme.PrimaryBorderColor}
                fontColor={Theme.PrimaryFontColor}
              >
                Cancel
              </Button>
              <Button progess={loadingSave} disabled={loadingSave} onClick={() => onSubmit()}>
                Add entity
              </Button>
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AddEntity;
