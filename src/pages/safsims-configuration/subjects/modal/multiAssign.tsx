import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  open: boolean;
  close: () => void;
  levelOptions: any[];
  subjects: any[];
  setMultiSubjects: (data: any[]) => void;
  getAllSubjects: () => void;
}

const MultiAssign = ({
  open,
  close,
  levelOptions,
  subjects,
  setMultiSubjects,
  getAllSubjects,
}: IProps) => {
  const [levels, setLevels] = useState<any>([]);
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();

  const onClose = () => {
    setLevels([]);
    setMultiSubjects([]);
    close();
  };

  const payload = {
    class_level_ids: levels?.map((level) => level?.value),
    subject_ids: subjects.map((subject) => subject?.id),
  };

  const assignSubjectsLevels = async (payload) => {
    if (!levels.length) {
      Notify('Please select a class level', { position: 'top-right' });
      return;
    }
    setIsLoading(true);
    try {
      await httpClient.post('/subjects/class-level', payload);
      setIsLoading(false);
      onClose();
      getAllSubjects();
      Notify('Subjects assigned successfully', { position: 'top-right' });
    } catch (error) {
      setIsLoading(false);
      handleError(error);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="25vw">
        <ModalClose onClick={onClose} style={{ marginTop: '5px' }}>
          {' '}
          &times;{' '}
        </ModalClose>
        <Box pad="20px">
          <Text size="16px">Assign Class</Text>
          <Spacer space={30} />
          <Box>
            <Text block> Assign subject(s): </Text>
            <Spacer space={10} />
            <Text bold size="14px">
              {subjects.map((subject) => subject?.subject_name).join(', ')}
            </Text>
            <Spacer space={40} />
            <Select
              placeholder="Select classes to assign"
              options={levelOptions}
              isMulti
              closeMenuOnSelect={false}
              required
              value={levels}
              onChange={(e) => {
                if (e === null && levels.length === 1) return setLevels([]);
                if (e.length) setLevels(e);
                else setLevels([...levels]);
              }}
              label={<Text size="10px"> Classes </Text>}
              style={{ width: '100%' }}
            />
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button progress={isLoading} onClick={() => assignSubjectsLevels(payload)}>
              Assign
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default MultiAssign;
