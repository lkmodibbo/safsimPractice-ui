import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  Notify,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getSessionStart } from 'redux/configuration/actions';
import { selectSessionsInfo } from 'redux/configuration/selector';
import SessionTermForm from './components/sessionTermForm';

export interface ITermListItem {
  id: string;
  term_order: number;
  name: string;
  description: string;
  start_date: Date | string;
  end_date: Date | string;
  next_term_start_date: Date | string;
  current_term: boolean;
  school_term_definition_id: string;
}

interface IProps {
  open: boolean;
  onClose: () => void;
  termList: ITermListItem[];
  createSession: (data: any) => void;
  loading: boolean;
  initializedSessions: string[];
}

const CreateSession = ({
  open,
  onClose,
  termList,
  createSession,
  loading,
  initializedSessions,
}: IProps) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getSessionStart());
  }, [dispatch]);

  const sessionsData = useSelector(selectSessionsInfo);
  const sessions = sessionsData.map((session) => {
    return {
      label: session.name,
      value: session.id,
    };
  });
  const [terms, setTerms] = useState<ITermListItem[]>([]);
  const [saveTerms, setSaveTerms] = useState<ITermListItem[]>([]);
  const [nextTermBrocast, setNextTermBrocast] = useState<{
    index: number;
    nextTermStartDate: string | Date;
  }>({ index: 0, nextTermStartDate: '' });

  const onInitTermList = useCallback(
    ({ termsDefination }: { termsDefination: ITermListItem[] }) => {
      const sortedTermList = termsDefination.sort((a, b) => a.term_order - b.term_order);
      setTerms(sortedTermList);
      setSaveTerms(sortedTermList);
    },
    [],
  );

  useEffect(() => {
    onInitTermList({ termsDefination: termList });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termList]);

  const options = sessions.filter(({ value }) => !initializedSessions.some((x) => x === value));

  const deleteTerm = (term_id) => {
    const newTerms = terms.filter(({ id }) => id !== term_id);
    setTerms(newTerms);
  };

  const [sessionId, setSessionId] = useState<{ label: string; value: string } | undefined>(
    undefined,
  );
  const [render, refreshState] = useState(false);

  const saveChanges = (data: ITermListItem, index: number) => {
    const nextTermStartDate = data.next_term_start_date;
    setSaveTerms((prevTerms) => {
      return prevTerms.map((term, i) => {
        if (i === index) {
          return { ...data };
        } else return { ...term };
      });
    });

    index += 1;
    setNextTermBrocast({ index, nextTermStartDate });
  };

  const callback = () => {
    onInitTermList({ termsDefination: termList });
    setSessionId(undefined);
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const onSubmit = () => {
    const status = saveTerms.find(
      (term) => !term.start_date || !term.end_date || !term.next_term_start_date,
    );

    const allTerms = saveTerms.map((term) => {
      return {
        ...term,
        term_order: term.term_order,
        start_date: term.start_date,
        end_date: term.end_date,
        next_term_start_date: term.next_term_start_date,
        current_term: term.current_term,
        school_term_definition_id: term.school_term_definition_id,
        session_id: sessionId?.value,
      };
    });
    if (!sessionId) Notify('Please select a valid session.', { status: 'error' });
    else if (status) Notify('Please fill all fields.', { status: 'error' });
    else {
      createSession({
        terms: allTerms,
        callback,
        onboardingCallback: () => CheckIfFromOnboarding('SESSION'),
      });
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        callback();
        onClose();
      }}
      center={false}
    >
      <ModalBody width="960px">
        <ModalClose
          onClick={() => {
            callback();
            onClose();
          }}
        >
          &times;
        </ModalClose>
        <Box pad="30px">
          <Text bold size="20px">
            {' '}
            Create Session{' '}
          </Text>
          <Box margin="30px 0 15px">
            <Select
              placeholder="Select session"
              required
              value={sessionId ? sessionId : ''}
              options={options}
              onChange={(e) => setSessionId(e)}
              label="Select session"
              spaceTop
              spaceBottom
              width={400}
            />
          </Box>
          <>
            {terms.map((term, index) => {
              const saveTerm = saveTerms.find((sTerm) => sTerm?.id === term?.id);
              return (
                <SessionTermForm
                  index={index}
                  key={term.id}
                  saveChanges={saveChanges}
                  term={term}
                  saveTerm={saveTerm}
                  terms={terms}
                  nextTermBrocast={nextTermBrocast}
                  deleteTerm={deleteTerm}
                />
              );
            })}
          </>
          <Button
            onClick={onSubmit}
            color={Theme.PrimaryGreen}
            height={56}
            style={{ marginTop: '50px' }}
            progress={loading}
          >
            <Text size="16px">Create Session</Text>
          </Button>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default CreateSession;
