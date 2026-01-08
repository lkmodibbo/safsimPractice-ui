import { Box, Button, Datepicker, Notify, Select, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useAllSessionGet from 'general-hooks/term-hooks/useAllSessionGet';
import { useAllTermDefinitionGet } from 'general-hooks/term-hooks/useAllTermDefinitionGet';
import moment from 'moment';
import { useState } from 'react';
import { SelectOptionType } from 'utils/types';

export const Step3 = ({ onFinish, goBack, loading }) => {
  const [rangeDate, setRangeDate] = useState({
    start: moment().startOf('month').format('YYYY-MM-DD'),
    end: moment().endOf('month').format('YYYY-MM-DD'),
  });

  const [selectedSession, setSelectedSession] = useState<SelectOptionType>(null);
  const [selectedTermDefinition, setSelectedTermDefinition] = useState<SelectOptionType>(null);

  const { sessions, loading: loadingSessions } = useAllSessionGet();
  const { termDefinition, loading: loadingTerms } = useAllTermDefinitionGet();

  const onSubmit = () => {
    if (selectedSession?.value) {
      if (selectedTermDefinition?.value) {
        if (rangeDate?.end > rangeDate?.start) {
          onFinish({
            rangeDate,
            term: selectedTermDefinition?.extra,
            session: selectedSession?.extra,
          });
        } else {
          Notify('Term start date must be before the end date.', { status: 'info' });
        }
      } else {
        Notify('Starting term is required.', { status: 'info' });
      }
    } else {
      Notify('Current academic session is required.', { status: 'info' });
    }
  };

  return (
    <Box>
      <Box pad="10px 0">
        <Text>Select current academic session to setup.</Text>
      </Box>
      <Box pad="20px 0" style={{ borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}` }}>
        <Select
          placeholder="Select Session"
          label={
            <Text size="10px" style={{ letterSpacing: '1px' }}>
              Select Session
            </Text>
          }
          options={sessions?.map((item) => ({ label: item?.name, value: item?.id, extra: item }))}
          height={34}
          width={200}
          value={selectedSession}
          onChange={(value) => setSelectedSession(value)}
        />
      </Box>

      <Box pad="10px 0">
        <Text>Select current term to setup.</Text>
      </Box>
      <Box pad="20px 0">
        <Select
          placeholder="Select Term"
          label={
            <Text size="10px" style={{ letterSpacing: '1px' }}>
              Select Term
            </Text>
          }
          options={termDefinition?.map((item) => ({
            label: item?.name,
            value: item?.id,
            extra: item,
          }))}
          height={34}
          width={200}
          value={selectedTermDefinition}
          onChange={(value) => setSelectedTermDefinition(value)}
        />
      </Box>
      <Box pad="20px 0" style={{ display: 'flex', gap: '10px' }}>
        <Datepicker
          width="45%"
          label="Term Start Date"
          value={rangeDate?.start ? moment(rangeDate?.start)?.toDate() : ''}
          onChange={(val) =>
            setRangeDate((prev) => ({
              ...prev,
              start: val ? moment(val).format('YYYY-MM-DD') : '',
            }))
          }
        />
        <Datepicker
          width="45%"
          label="Term End Date"
          value={rangeDate?.end ? moment(rangeDate?.end)?.toDate() : ''}
          onChange={(val) =>
            setRangeDate((prev) => ({ ...prev, end: val ? moment(val).format('YYYY-MM-DD') : '' }))
          }
        />
      </Box>

      <Box pad="10px 0" style={{ display: 'flex' }}>
        <Button pale onClick={goBack}>
          Previous
        </Button>
        <Button
          style={{ marginLeft: 'auto' }}
          loading={loading}
          disabled={loading}
          onClick={onSubmit}
        >
          Finish
        </Button>
      </Box>
    </Box>
  );
};
