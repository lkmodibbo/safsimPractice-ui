import {
  Box,
  Button,
  Checkbox,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  Text,
} from '@flexisaf/flexibull2';
import { useState } from 'react';
import { handleError } from 'utils/utils';
import useCreateInventoryItemCategory from '../hooks/useCreateCategory';

interface IAddCategoryModal {
  close: () => void;
  open: boolean;
  refetch?: any;
}

const AddCategoryModal = ({ close, open, refetch }: IAddCategoryModal) => {
  const [name, setName] = useState('');

  const [description, setDescription] = useState('');

  const [saveAnother, setSaveAnother] = useState(false);

  const handleClose = () => {
    setName('');
    setDescription('');
    setSaveAnother(false);
    close();
  };

  const { createInventoryItemCategory, loading } = useCreateInventoryItemCategory();

  const handleSubmit = async () => {
    try {
      const res = await createInventoryItemCategory({ description, name });
      if (res.success) {
        refetch();
        if (saveAnother) {
          setName('');
          setDescription('');
        } else {
          handleClose();
        }
      }
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Add Category
              </Text>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Name"
                  disable={false}
                  placeholder="Enter name"
                  style={{ width: '100%' }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Box>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Description"
                  disable={false}
                  placeholder="Enter description"
                  style={{ width: '100%' }}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Box>

              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  justifyContent: 'space-between',
                }}
              >
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Checkbox
                    checked={saveAnother}
                    onChange={(e) => {
                      e.stopPropagation();
                      setSaveAnother(!saveAnother);
                    }}
                    size="15px"
                  />
                  Save & add another
                </Box>
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <Button onClick={handleClose} fontColor="black" color="#D8D8E3">
                    Cancel
                  </Button>
                  <Button
                    color="#0066F5"
                    onClick={handleSubmit}
                    progress={loading}
                    disabled={!name.trim() || !description.trim()}
                  >
                    {loading ? 'Submitting...' : 'Submit'}
                  </Button>
                </Box>
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default AddCategoryModal;
