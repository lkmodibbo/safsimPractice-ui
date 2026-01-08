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
import { ExpenseCategoryDto } from 'generated';
import { useExpenseCategoryDelete } from '../hooks/useExpenseCategory';

interface IDeleteCategoryModal {
  close: () => void;
  open: boolean;
  refetchCategories: () => void;
  expenseCategoryData: ExpenseCategoryDto;
}

const DeleteExpenseCategoryModal = ({
  close,
  open,
  refetchCategories,
  expenseCategoryData,
}: IDeleteCategoryModal) => {
  const { deleteExpenseCategory, loading } = useExpenseCategoryDelete();

  const handleDeleteAssetCategory = () => {
    deleteExpenseCategory(expenseCategoryData?.id as string, onSuccess);
  };

  const onSuccess = () => {
    refetchCategories();
    close();
  };

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw" style={{ backgroundColor: '#fff' }}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Grid default="1fr" alignItems="center">
            <Box>
              <img src={DeleteSVG} alt="delete svg" />
            </Box>
            <Text size={Theme.H5} style={{ fontWeight: '600' }}>
              Delete Category
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              This action would delete <b>{expenseCategoryData?.name}</b> category from to the
              system. <br />
              Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              pale
              onClick={close}
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              spaceRight
            >
              Cancel
            </Button>
            <Button
              progress={loading}
              disabled={loading}
              color={Theme.PrimaryRed}
              onClick={() => handleDeleteAssetCategory()}
            >
              Yes, delete category
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteExpenseCategoryModal;
