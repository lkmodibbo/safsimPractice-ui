import {
  Box,
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { gradeTemplateData } from './components/gradeTemplateData';

interface IProps {
  isOpen: boolean;
  onClose: () => void;
  handleSave: (groupName: string, data: any[]) => void;
}

const GradingTemplateModal = ({ isOpen, onClose, handleSave }: IProps) => {
  const [selected, setSelected] = useState<string>('');

  const close = () => {
    setSelected('');
    onClose();
  };

  const onSubmit = () => {
    handleSave(selected, gradeTemplateData[selected]);
    close();
  };
  const width = useBreakpointValue({ base: '100%', md: '70vw', lg: '60vw' });

  return (
    <>
      <Modal open={isOpen} onClose={close} center={false}>
        <ModalBody width={width}>
          <ModalClose onClick={close}> &times; </ModalClose>

          <Box pad="30px">
            <Text bold size="20px">
              Grade Format Template
            </Text>

            <Box margin="50px 0 0 0">
              {Object.keys(gradeTemplateData).map((item) => (
                <Box key={item} margin="0 0 20px 0">
                  <Box display="flex" style={{ alignItems: 'center' }}>
                    <Checkbox
                      size={'20px'}
                      checked={item === selected}
                      onChange={(e) => {
                        e.stopPropagation();
                        setSelected(item);
                      }}
                    />
                    <Text bold size="14px">
                      {item}
                    </Text>
                  </Box>
                  <Box>
                    <Table striped cellPad="12px 15px">
                      <table>
                        <thead>
                          <tr>
                            <th>Range</th>
                            <th>Letter Grade</th>
                            <th>Remark</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gradeTemplateData[item].map((data) => (
                            <tr key={data.id}>
                              <td>
                                {data.startRange} - {data.endRange}
                              </td>
                              <td> {data.letterGrade} </td>
                              <td> {data.remark} </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </Table>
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
              <Button disabled={!selected} onClick={onSubmit}>
                Submit
              </Button>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </>
  );
};

export default GradingTemplateModal;
