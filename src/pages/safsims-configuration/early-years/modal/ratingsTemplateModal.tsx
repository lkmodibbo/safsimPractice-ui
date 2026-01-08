import {
  Box,
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import { returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';
import { templateData } from './components/templateData';

interface IData {
  pid: string;
  traitName: string;
  sortOrder: number;
  checked?: boolean;
  subTraits: {
    pid: string;
    td_order: number;
    definition: string;
    checked?: boolean;
  }[];
}

interface IProps {
  isOpen: boolean;
  onClose: () => void;
  handleSave: (data: any[]) => void;
}

const RatingsTemplateModal = ({ isOpen, onClose, handleSave }: IProps) => {
  const defaultData = Object.keys(templateData).map((item, i) => ({
    pid: uuidv4(),
    traitName: item,
    subTraits: templateData[item].map((sub, index) => ({
      pid: uuidv4(),
      td_order: index,
      definition: sub,
      checked: false,
    })),
    sortOrder: i,
    checked: false,
  }));

  const [selected, setSelected] = useState<IData[]>(defaultData);

  const close = () => {
    setSelected(defaultData);
    onClose();
  };

  const handleCheckAll = (e, item: IData) => {
    e.stopPropagation();
    const val = e.target.checked;
    item.checked = val;
    item.subTraits = item.subTraits.map((sub) => ({
      ...sub,
      checked: val,
    }));
    const newArr = returnUpdatedList(item, selected, 'pid');
    setSelected([...newArr]);
  };

  const handleSingleCheck = (e, item: IData, subItem) => {
    e.stopPropagation();
    const val = e.target.checked;
    if (val) item.checked = val;
    subItem.checked = val;
    const newArr = returnUpdatedList(subItem, item.subTraits, 'pid');
    item.subTraits = newArr;
    const newList = returnUpdatedList(item, selected, 'pid');
    setSelected([...newList]);
  };

  const onSubmit = () => {
    const data = selected
      .filter((item) => item.checked)
      .map((item) => ({
        ...item,
        subTraits: item.subTraits.filter((sub) => sub.checked),
      }));

    handleSave(data);
    close();
  };

  return (
    <>
      <Modal open={isOpen} onClose={close} center={false}>
        <ModalBody width="60vw">
          <ModalClose onClick={close}> &times; </ModalClose>

          <Box pad="30px">
            <Text bold size="20px">
              Early Years Assessment Template
            </Text>

            <Box margin="50px 0 0 0">
              {selected
                .sort((a, b) => a.sortOrder - b.sortOrder)
                .map((item) => (
                  <Box key={item.pid} margin="0 0 20px 0">
                    <Box display="flex" style={{ alignItems: 'center' }}>
                      <Checkbox
                        size={'20px'}
                        checked={item.checked}
                        onChange={(e) => handleCheckAll(e, item)}
                      />
                      <Text bold size="14px">
                        {item.traitName}
                      </Text>
                    </Box>
                    <Box margin="0 0 0 20px">
                      {item.subTraits
                        .sort((a, b) => a.td_order - b.td_order)
                        .map((sub) => (
                          <Box key={sub.pid} display="flex" style={{ alignItems: 'center' }}>
                            <Checkbox
                              checked={sub.checked}
                              onChange={(e) => handleSingleCheck(e, item, sub)}
                              size={'20px'}
                            />
                            <Text size="12px">{sub.definition}</Text>
                          </Box>
                        ))}
                    </Box>
                  </Box>
                ))}
            </Box>
          </Box>

          <ModalFooter>
            <Box align="right" pad="30px">
              <Button
                pale
                color={Theme.PrimaryGrey}
                fontColor={Theme.PrimaryGrey}
                onClick={close}
                spaceRight
              >
                Cancel
              </Button>
              <Button disabled={!!!selected.find((item) => item.checked)} onClick={onSubmit}>
                Submit
              </Button>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </>
  );
};

export default RatingsTemplateModal;
