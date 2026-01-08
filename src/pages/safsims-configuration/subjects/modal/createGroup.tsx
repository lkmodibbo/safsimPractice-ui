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
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';

const CreateGroup = ({
  open,
  close,
  fetchListGroup,
  createGroup,
  editGroupName,
  selectedData,
  buttonLoading,
  selectedTerm,
}) => {
  const [groupName, setGroupName] = useState(selectedData ? selectedData.name : '');
  const [weight, setWeight] = useState(false);

  const [addAnother, setAddAnother] = useState(false);

  const handleSubmit = () => {
    let data;

    if (selectedData) {
      data = {
        name: groupName,
        term_id: selectedTerm?.value?.term_id,
      };
      editGroupName(data, selectedData?.id, () => {
        fetchListGroup();
        close();
      });
    } else {
      data = {
        name: groupName,
        requires_subject_weight: weight,
        term_id: selectedTerm?.value?.term_id,
      };
      createGroup(data, () => {
        setGroupName('');
        setWeight(false);
        fetchListGroup();
        if (!addAnother) close();
      });
    }
  };

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="30vw">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box pad="18px 20px">
          <Text size={Theme.H6} style={{ fontWeight: 600 }}>
            {selectedData ? 'Edit Group Name' : 'Create group'}
          </Text>
        </Box>
        <Box>
          <Box pad="38px 20px 18px">
            <Input
              label={<Text style={{ paddingBottom: '10px' }}>Group Name</Text>}
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              desc={
                <Text size={Theme.Paragraph} style={{ paddingTop: '10px' }}>
                  What would you like to call this group
                </Text>
              }
              placeholder="Search groups"
              width="100%"
              spaceTop
              spaceBottom
            />
          </Box>
          {!selectedData && (
            <Box background="#EEDEFE" margin="10px 0 0" pad="18px 20px">
              <Checkbox
                size="18px"
                checked={weight}
                onChange={(e) => {
                  e.stopPropagation();
                  setWeight(e.target.checked);
                }}
                label={
                  <Box>
                    <Text block style={{ fontWeight: '600' }}>
                      Requires subject weight
                    </Text>
                    <Text>
                      By checking this, any subject selected must be assign a grading weight
                    </Text>
                  </Box>
                }
                elevate="high"
              />
            </Box>
          )}
        </Box>
        <ModalFooter>
          <Box pad="18px 20px">
            <Grid default="auto max-content" alignItems="center">
              <Box>
                {!selectedData && (
                  <Checkbox
                    checked={addAnother}
                    onChange={(e) => {
                      e.stopPropagation();
                      setAddAnother(e.target.checked);
                    }}
                    label="Add another"
                    elevate="high"
                  />
                )}
              </Box>
              <Box>
                <Button
                  spaceRight
                  pale
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={close}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!groupName}
                  progress={buttonLoading}
                  color="#0066F5"
                >
                  {selectedData ? 'Update group name' : 'Save & create group'}
                </Button>
              </Box>
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default CreateGroup;
