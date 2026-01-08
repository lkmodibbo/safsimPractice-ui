import { Box, Button, Modal, ModalBody, ModalClose, Select } from '@flexisaf/flexibull2';
import DatePicker from 'components/datepicker';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { ImportDiscountDto } from 'generated';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { MonthType } from 'utils/types';
import useImportPreviousDiscount from '../hooks/useImportPreviousDiscount';

interface IProps {
  isOpen: boolean;
  onClose: () => void;
  term: any;
  presentDate?: string; // moment ISO string
}

const ImportPrevDiscountModal = ({ onClose, isOpen, term, presentDate }: IProps) => {
  const isTermly = useIsTermlySetup();
  const termId = term?.term_id;

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
    allTerms,
  } = useGroupTermsBySessions({});

  const [selectedDate, setSelectedDate] = useState<string>(moment().toISOString());

  const { loading, postImportDiscount } = useImportPreviousDiscount();

  useEffect(() => {
    setSelectedTerm(null);
  }, [allTerms, setSelectedTerm]);

  const onSubmit = async () => {
    const payload: ImportDiscountDto = {
      to_month: isTermly
        ? undefined
        : (moment(presentDate).format('MMMM').toUpperCase() as MonthType),
      to_year: isTermly ? undefined : parseInt(moment(presentDate).format('YYYY')),
      to_term_id: !isTermly ? undefined : termId,
      from_month: isTermly
        ? undefined
        : (moment(selectedDate).format('MMMM').toUpperCase() as MonthType),
      from_year: isTermly ? undefined : parseInt(moment(selectedDate).format('YYYY')),
      from_term_id: !isTermly ? undefined : selectedTerm?.value?.term_id,
    };

    const { success } = await postImportDiscount(payload);
    if (success) {
      onClose();
    }
  };

  return (
    <>
      <Modal open={isOpen} onClose={onClose} center>
        <ModalBody width="45vw">
          <ModalClose onClick={onClose}>&times;</ModalClose>
          <Box pad="10px 30px">
            <h1>Import Previous Discounts </h1>
          </Box>
          <Box pad="10px 30px">
            <p>Select the {isTermly ? 'Term' : 'Month'} you want to import discount from.</p>
            {isTermly ? (
              <Box style={{ display: 'flex' }} margin="20px 0">
                <Select
                  label="Session"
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
                  style={{ width: '100%' }}
                />
                <Select
                  label="Term"
                  spaceTop
                  value={selectedTerm}
                  options={selectTermOptions
                    .filter((item) => item.term_id !== termId)
                    .map((item) => ({
                      label: `${item.school_term_definition?.term_definition?.description}`,
                      value: item,
                    }))}
                  onChange={(e) => {
                    setSelectedTerm(e);
                  }}
                  style={{ width: '100%' }}
                />
              </Box>
            ) : (
              <Box style={{ display: 'flex' }} margin="20px 0">
                <DatePicker
                  label="month/year"
                  hideDay
                  value={selectedDate}
                  onDateChange={(date) =>
                    setSelectedDate(moment(date).startOf('month').toISOString())
                  }
                />
              </Box>
            )}
          </Box>
          <Box margin="20px 30px" display="flex" style={{ justifyContent: 'flex-end' }}>
            <Button disabled={false} progress={false} onClick={onSubmit}>
              Import Discounts
            </Button>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default ImportPrevDiscountModal;
