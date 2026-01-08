import {
  Box,
  Button,
  Checkbox,
  EmptyState,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  Select,
  Table,
} from '@flexisaf/flexibull2';
import DatePicker from 'components/datepicker';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import moment from 'moment';
import { useState } from 'react';
import useImportPreviousInvoice from '../hooks/useImportPreviousInvoice';

const columns = [
  {
    title: 'S/N',
    dataIndex: 'serial_number',
    key: 'serial_number',
  },
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
];

interface IProps {
  isOpen: boolean;
  onClose: () => void;
  callback: () => void;
  term: any;
  presentDate?: string; // moment ISO string
}

const ImportTemplateModal = ({ onClose, isOpen, term, callback, presentDate }: IProps) => {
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

  const [includeDiscount, setIncludeDiscount] = useState(false);

  const { previousTemplates, isImportingSettings, previousLoading, importSettings } =
    useImportPreviousInvoice({
      termId,
      presentDate,
      previousDate: selectedDate,
      previousTermId: selectedTerm?.value?.term_id,
      includeDiscount: includeDiscount ? true : false,
      callback: () => {
        callback();
        onClose();
      },
    });

  return (
    <>
      <Modal open={isOpen} onClose={onClose} center>
        <ModalBody width="45vw">
          <ModalClose onClick={onClose}>&times;</ModalClose>
          <Box pad="10px 30px">
            <h1>Import Invoice Settings</h1>
          </Box>
          <Box pad="10px 10px">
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

            {previousLoading ? (
              <Box pad="150px 0">
                <Loader color={Theme.PrimaryColor} section />
              </Box>
            ) : (
              <>
                {previousTemplates.length > 0 ? (
                  <>
                    <Table striped cellPad="15px 20px">
                      <table>
                        <thead>
                          <tr>
                            {columns &&
                              columns.map((elem, index) => {
                                return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                              })}
                          </tr>
                        </thead>
                        <tbody>
                          {previousTemplates.map((elem, index) => {
                            return (
                              <tr key={index}>
                                <td>{++index}</td>
                                <td> {elem?.class_level?.name} </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </Table>

                    <Box pad="5px 0">
                      <Checkbox
                        label="Include all discounts."
                        onClick={() => setIncludeDiscount(includeDiscount ? false : true)}
                        size="15px"
                        checked={includeDiscount}
                      />
                    </Box>

                    <Box margin="20px 0" display="flex" style={{ justifyContent: 'flex-end' }}>
                      <Button
                        disabled={isImportingSettings}
                        progress={isImportingSettings}
                        onClick={importSettings}
                      >
                        Import Settings
                      </Button>
                    </Box>
                  </>
                ) : (
                  <EmptyState type="users" title="There are currently no records." />
                )}
              </>
            )}
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default ImportTemplateModal;
