import { Box, Button, Input, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { useEffect, useState } from 'react';
import { handleError } from 'utils/utils';
import useUpdateInventoryItemCategory from '../hooks/useUpdateCategory';

interface IUpdateCategoryModal {
  close: () => void;
  open: boolean;
  refetch?: any;
  item?: {
    id: string;
    name: string;
    description: string;
  };
}

const UpdateCategoryModal = ({ close, open, refetch, item }: IUpdateCategoryModal) => {
  const [name, setName] = useState('');

  const [description, setDescription] = useState('');

  const handleClose = () => {
    setName('');
    setDescription('');
    close();
  };

  // Set input fields when item changes or modal opens
  useEffect(() => {
    if (open && item) {
      setName(item.name || '');
      setDescription(item.description || '');
    }
  }, [item, open]);

  const { loading, updateInventoryItemCategory } = useUpdateInventoryItemCategory();

  const handleSubmit = async () => {
    if (!item) return;

    try {
      const res = await updateInventoryItemCategory({ id: item?.id, name, description });
      if (res.success) {
        refetch();
      }
      handleClose(); // optionally close modal after successful submission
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
                Update Category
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
                    {loading ? 'Updating...' : 'Update'}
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

export default UpdateCategoryModal;
