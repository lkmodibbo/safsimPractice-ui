import {
  Box,
  Button,
  Datepicker,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import useCreateWeek from '../hooks/useCreateWeek';
import useWeekDelete from '../hooks/useWeekDelete';
import useWeekEdit from '../hooks/useWeekEdit';

interface IProps {
  open: boolean;
  close: () => void;
  form: any;
  isEditWeek: boolean;
  weekData: any;
  selectedTermProp: SelectOptionType;
  refetchWeeks: () => void;
  setWeekModal: (val: boolean) => void;
}

const WeeksModal = ({
  open,
  close,
  form,
  isEditWeek,
  weekData,
  selectedTermProp,
  refetchWeeks,
  setWeekModal,
}: IProps) => {
  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({ defaultSelected: selectedTermProp });

  const [termId, setTermId] = useState(selectedTerm?.value?.term_id);
  const [dateData, setDateData] = useState<any>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isDelete, setIsDelete] = useState(false);

  useEffect(() => {
    setDateData([weekData?.start_date, weekData?.end_date]);
    setStartDate(weekData?.start_date);
    setEndDate(weekData?.end_date);
  }, [weekData]);

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const listOfWeekOrders = Array.from({ length: 15 }, (_, i) => i + 1).map((number) => {
    return { label: number, value: number };
  });

  const handleDate = (val) => {
    setDateData(val);
    setStartDate(val[0]);
    setEndDate(val[1]);
  };

  const { loading, createWeek } = useCreateWeek();

  const { editLoading, editWeek } = useWeekEdit();

  const { isDeleting, deleteWeek } = useWeekDelete();

  const refetchCallback = () => {
    if (isDelete) setIsDelete(false);
    refetchWeeks();
    resetFields();
    close();
  };

  const handleSave = () => {
    validateFields((err, values) => {
      if (!err) {
        if (!startDate || !endDate) {
          Notify('Please select a start and end date', { status: 'warning' });
          return;
        }

        if (isEditWeek) {
          const editData = {
            ...weekData,
            name: values?.name,
            week_order: values?.week_order?.value,
            start_date: startDate,
            end_date: endDate,
            term: {
              session_id: selectedTerm?.value?.session?.id,
              term_id: selectedTerm?.value?.term_id,
              term_name: selectedTerm?.value?.school_term_definition?.name,
            },
          };
          editWeek(editData, () => {
            refetchCallback();
          });
        } else {
          const data = {
            term_id: termId,
            name: values?.name,
            week_order: values?.week_order?.value,
            start_date: startDate,
            end_date: endDate,
          };

          createWeek(data, () => {
            refetchCallback();
          });
        }
      }
    });
  };

  const handleDelete = () => {
    if (weekData?.submitted_lesson_plans > 0) {
      Notify('Week already has less plan(s) assigned to it. Deletion not allowed.', {
        status: 'error',
      });
      return;
    } else setIsDelete(true);
  };

  let errors;

  return (
    <>
      <Modal open={open} onClose={close}>
        <ModalBody width="40vw">
          <ModalClose onClick={close}> &times; </ModalClose>
          <Box round pad="28px" background="#fff">
            <Box margin="0 0 40px 0">
              <Text block size={Theme.H6}>
                {isEditWeek ? 'Edit Week' : 'Add Week'}
              </Text>
              <Box pad="24px 0">
                <Box pad="0 0 20px 0">
                  <Select
                    label={<Text size="10px">Session</Text>}
                    spaceTop
                    value={sessionValue}
                    spaceRight
                    options={Object.keys(groupedTermsBySessions).map((item) => ({
                      label: item,
                      value: groupedTermsBySessions[item],
                    }))}
                    onChange={(e) => {
                      setSessionValue(e);
                      setSelectedTerm(null);
                      setSelectTermOptions(e.value);
                    }}
                  />
                  <Select
                    label={<Text size="10px">Term</Text>}
                    spaceTop
                    value={selectedTerm}
                    options={selectTermOptions.map((item) => ({
                      label: `${item.school_term_definition?.term_definition?.description}`,
                      value: item,
                    }))}
                    onChange={(e) => {
                      setSelectedTerm(e);
                      setTermId(e.value?.term_id);
                    }}
                  />
                </Box>
                <Grid default="1fr">
                  <Input
                    type="text"
                    placeholder="Enter week name"
                    label="Week"
                    spaceTop
                    spaceBottom
                    error={(errors = getFieldError('name') ? 'Week name is required' : null)}
                    {...getFieldProps('name', {
                      initialValue: weekData?.name || '',
                      rules: [{ required: true }],
                    })}
                  />
                </Grid>
                <Box pad="20px 0">
                  <Datepicker
                    range
                    block
                    label={<Text size="10px">Start date / End date</Text>}
                    style={{ width: '100%' }}
                    onChange={(val) => handleDate(val)}
                    value={dateData}
                  />
                </Box>
                <Box pad="22px 0">
                  <Select
                    placeholder="Select week order"
                    label="Week Order"
                    options={listOfWeekOrders.map((order) => {
                      return {
                        label: order.label,
                        value: order.value,
                      };
                    })}
                    error={(errors = getFieldError('week_order') ? 'Week order is required' : null)}
                    {...getFieldProps('week_order', {
                      initialValue: weekData.week_order
                        ? { label: weekData.week_order, value: weekData.week_order }
                        : undefined,
                      rules: [{ required: true }],
                    })}
                  />
                </Box>
              </Box>
            </Box>
          </Box>
          <ModalFooter>
            <Box pad="28px">
              <Grid default="max-content auto max-content max-content">
                {isEditWeek ? (
                  <Button
                    spaceLeft
                    spaceRight
                    color={Theme.PrimaryRed}
                    onClick={() => handleDelete()}
                  >
                    Delete
                  </Button>
                ) : (
                  <Box />
                )}
                <Box />
                <Button
                  pale
                  spaceRight
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={close}
                >
                  Cancel
                </Button>
                <Button
                  spaceLeft
                  spaceRight
                  progress={loading || editLoading}
                  onClick={() => handleSave()}
                >
                  Save
                </Button>
              </Grid>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>

      <DeleteModal
        isOpen={isDelete}
        onClose={() => setIsDelete(!isDelete)}
        title="Delete Week"
        description={`This action will delete ${weekData.name} from the system. Are you sure you want to proceed?`}
        isLoading={isDeleting}
        onDelete={() => deleteWeek(weekData?.id, refetchCallback)}
      />
    </>
  );
};

export default createForm()(WeeksModal);
