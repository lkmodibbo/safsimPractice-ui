import { Box, Datepicker, Grid, Input, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { ITermListItem } from '../createSession';

type NType = {
  index: number;
  nextTermStartDate: string | Date;
};

interface IProps {
  term: ITermListItem;
  saveTerm: ITermListItem | undefined;
  deleteTerm: (term_id: string) => void;
  saveChanges: (term: ITermListItem, index: number) => void;
  reset?: boolean;
  terms: ITermListItem[];
  nextTermBrocast: NType;
  index: number;
}

const SessionTermForm = ({
  term,
  deleteTerm,
  saveTerm,
  saveChanges,
  terms,
  nextTermBrocast,
  index,
}: IProps) => {
  const [start_date, setStartDate] = useState<Date | string>(term.start_date);
  const [end_date, setEndDate] = useState<Date | string>(term.end_date);
  const [next_term_start_date, setNextTermStartDate] = useState<Date | string>(
    term.next_term_start_date,
  );
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (saveTerm) {
      setStartDate(saveTerm.start_date);
      setEndDate(saveTerm.end_date);
      setNextTermStartDate(saveTerm.next_term_start_date);
    }
  }, [saveTerm, saveTerm?.end_date, saveTerm?.next_term_start_date, saveTerm?.start_date]);

  useEffect(() => {
    if (next_term_start_date) {
      const data = {
        ...term,
        start_date,
        end_date,
        next_term_start_date,
      };
      saveChanges(data, index);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next_term_start_date]);

  useEffect(() => {
    if (nextTermBrocast.index === index) {
      const newStartDate = nextTermBrocast.nextTermStartDate;
      const newEndDate = newStartDate ? new Date(moment(newStartDate).add(2, 'M').toDate()) : '';
      const nextTermStartDate = newStartDate
        ? new Date(moment(newEndDate).add(14, 'days').toDate())
        : '';
      setStartDate(newStartDate);
      setEndDate(newEndDate);
      setNextTermStartDate(nextTermStartDate);
    }
  }, [index, nextTermBrocast.index, nextTermBrocast.nextTermStartDate]);

  const shouldShowButton = (termList, terms) => {
    if (termList.length > terms.length) {
      const item = terms[terms.length - 1];
      return item.id === term.id;
    } else {
      return false;
    }
  };

  return (
    <>
      <Box style={{ borderBottom: '1px dashed #d1d1d1' }}>
        <Grid
          default="max-content max-content max-content max-content"
          md="max-content max-content max-content max-content"
          sm="1fr"
        >
          <Input
            placeholder="Select term"
            label="Term"
            disabled
            value={term.name}
            spaceTop="40px"
            spaceRight
            spaceBottom
          />

          <Datepicker
            label={
              <Text size="10px" uppercase>
                Term Start Date
              </Text>
            }
            onChange={(val) => {
              setStartDate(val);
              setEndDate(new Date(moment(val).add(2, 'M').toDate()));
            }}
            required
            value={start_date}
            spaceTop="40px"
            spaceRight
            spaceBottom
          />
          <Datepicker
            label={
              <Text size="10px" uppercase>
                Term End Date
              </Text>
            }
            onChange={(val) => {
              setEndDate(val);
              setNextTermStartDate(new Date(moment(val).add(14, 'days').toDate()));
            }}
            required
            minDate={new Date(start_date)}
            value={end_date}
            spaceTop="40px"
            spaceRight
            spaceBottom
          />
          <Datepicker
            label={
              <Text size="10px" uppercase>
                Next Term Start Date
              </Text>
            }
            onChange={(val) => setNextTermStartDate(val)}
            required
            minDate={new Date(end_date)}
            value={next_term_start_date}
            spaceTop="40px"
            spaceRight
            spaceBottom
          />
          {/* <Button onClick={() => deleteTerm(term.id)} color={Theme.PrimaryRed} icon={<i className="saf-fi-rr-trash" style={{ fontSize: "14px" }} />} spaceRight /> */}
          {/* <Button disabled={shouldShowButton()} color={Theme.PrimaryFontColor} fontColor="#fff" > <Text size="12px">Add another</Text> </Button> */}
        </Grid>
        {error && (
          <Box style={{ margin: '10px 0' }}>
            <Text color={Theme.PrimaryRed}>{error}</Text>
          </Box>
        )}
      </Box>
    </>
  );
};

export default SessionTermForm;
