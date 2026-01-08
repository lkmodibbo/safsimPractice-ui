import {
  Box,
  Button,
  EmptyState,
  Grid,
  Loader,
  PageTitle,
  Spacer,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Notify } from '@flexisaf/flexibull2/build/notify';
import { OnboardingStepsEnum } from 'components/onboarding/StepsInfo';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import JoyrideComponent from 'components/onboarding/joyride';
import StatusIndicator from 'components/statusIndicator';
import { Theme } from 'config/theme';
import moment from 'moment';
import { Fragment, useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { connect, useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  createNewSessionStart,
  fetchAllArmsStart,
  fetchAllExistingTermsStart,
  fetchAllTermDefStart,
  fetchClassLevelStart,
  handleCreateSessionModal,
  setCurrentTermStart,
} from 'redux/configuration/actions';
import {
  selectAllExistingTerms,
  selectButtonLoading,
  selectCreateSessionModal,
  selectIsLoading,
  selectTermDefinition,
} from 'redux/configuration/selector';
import { selectCurrentOnboardingStep, selectOnboarded } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { ITermDefinitionItem } from '../term';
import { TermProvider } from './modal/components/hooks/termContext';
import CreateSession from './modal/createSession';
import InitalizeTerm from './modal/initalizeTerm';

import PermissionChecker from 'components/permissionChecker';
import usePermissions from 'general-hooks/usePermissions';
import { PRIVILEGES } from 'utils/privileges';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const step1 = [
  {
    target: '.first_step',
    content: 'Click on this button to create a new session',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content: 'Click on this button to configure and initialize a term',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'Click on this button to view and update your current term settings',
    disableBeacon: true,
  },
  {
    target: '.fourth_step',
    content: 'Click on this button to set term as current term',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.second_step',
    content: 'Click on this button to configure and initialize a term',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'Click on this button to view and update your current term settings',
    disableBeacon: true,
  },
  {
    target: '.fourth_step',
    content: 'Click on this button to set term as current term',
    disableBeacon: true,
  },
];

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
  margin-bottom: 20px;
`;
export interface IAllExistingTerm {
  current_term: boolean;
  end_date: Date;
  initialized: boolean;
  next_term_start_date: Date;
  start_date: Date;
  term_id: string;
  school_term_definition: ITermDefinitionItem;
  session: {
    id: string;
    name: string;
  };
}

interface IProps {
  createSessionModal: boolean;
  buttonLoading: boolean;
  handleCreateSessionModal: (data: boolean) => void;
  createSession: (data: any) => void;
  termDefinitionList: ITermDefinitionItem[];
  loading: boolean;
  fetchAllExistingTerms: () => void;
  allExistingTerms: IAllExistingTerm[];
  setCurrentTerm: (data: any) => void;
  fetchAllTermDefinitions: () => void;
}

const InitializeSessionAndTerm = ({
  createSessionModal,
  buttonLoading,
  handleCreateSessionModal,
  createSession,
  termDefinitionList,
  loading,
  fetchAllExistingTerms,
  allExistingTerms,
  setCurrentTerm,
  fetchAllTermDefinitions,
}: IProps) => {
  const [initalizeTermModal, setInitalizeTermModal] = useState<boolean>(false);

  const history = useNavigate();
  const dispatch = useDispatch();

  const { CheckIfFromOnboarding } = useOnboarding();

  useEffect(() => {
    fetchAllExistingTerms();
    fetchAllTermDefinitions();
    dispatch(fetchClassLevelStart());
    dispatch(fetchAllArmsStart());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, fetchAllExistingTerms, fetchAllTermDefinitions]);

  const onSetCurrentTerm = (data) => {
    const term = {
      session_id: data.session.id,
      start_date: data.start_date,
      end_date: data.end_date,
      next_term_start_date: data.next_term_start_date,
      current_term: true,
      term_id: data.term_id,
      initialized: true,
      mid_term_date: data?.mid_term_date,
      callback: () => CheckIfFromOnboarding(OnboardingStepsEnum.TERM_DEFINITION),
    };
    setCurrentTerm(term);
  };

  const onModalClose = () => {
    setActiveTerm(undefined);
    setInitalizeTermModal(false);
    fetchAllExistingTerms();
    fetchAllTermDefinitions();
  };

  const currentTerm = allExistingTerms?.find(({ current_term }) => current_term === true);
  const currentSession = allExistingTerms?.filter(
    ({ session }) => session.id === currentTerm?.session.id,
  );
  const filteredTerms = allExistingTerms?.filter(
    ({ session }) => session.id !== currentTerm?.session.id,
  );

  const hasOnboarded = useSelector(selectOnboarded);
  const currentOnboardingStep = useSelector(selectCurrentOnboardingStep);

  const disableTermConfigButton = useMemo(
    () => !hasOnboarded && currentOnboardingStep?.name !== OnboardingStepsEnum.TERM_DEFINITION,
    [currentOnboardingStep, hasOnboarded],
  );

  const sessionGroups = filteredTerms?.reduce((total, term) => {
    if (total[term.session.id]) total[term.session.id] = [...total[term.session.id], term];
    else total[term.session.id] = [term];
    return total;
  }, {});

  const all_terms = useMemo(
    () =>
      termDefinitionList?.map((item) => {
        return {
          id: item.id,
          term_order: item.definition_order,
          name: item.name,
          description: item.term_definition.description,
          start_date: '',
          end_date: '',
          next_term_start_date: '',
          current_term: false,
          school_term_definition_id: item.id,
        };
      }),
    [termDefinitionList],
  );

  const [termList, setTermList] = useState(all_terms);
  const [activeTerm, setActiveTerm] = useState<IAllExistingTerm | undefined>(undefined);

  useEffect(() => {
    setTermList(all_terms);
  }, [termDefinitionList, all_terms]);

  const warn = () => {
    Notify('You need to have term definitions configured on your system first.', {
      status: 'error',
    });
  };

  const sessionSort = (a, b) => parseInt(b.split('-')[0]) - parseInt(a.split('-')[0]);
  const textSize = useBreakpointValue({ base: Theme.Paragraph, md: Theme.H6 });

  const { checkPermission } = usePermissions();

  const sessionCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.SESSION_CREATE),
    [checkPermission],
  );
  const sessionUpdate_P = useMemo(
    () => checkPermission(PRIVILEGES.SESSION_EDIT),
    [checkPermission],
  );
  const sessionDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.SESSION_DELETE),
    [checkPermission],
  );

  return (
    <>
      <Box>
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            <PageTitle>
              {' '}
              <Text bold title="Start Session and Term" size={Theme.H6}>
                Start Session and Term
              </Text>{' '}
            </PageTitle>
            <Box margin="36px 0 50px 0">
              <JoyrideComponent steps={!currentSession ? step1 : step2} />
              <Grid default="max-content auto max-content" sm="max-content auto max-content">
                <Box>
                  <Box>
                    <Text block color={Theme.PrimaryGrey} size={textSize}>
                      {' '}
                      Current Session{' '}
                    </Text>
                    <Spacer />
                    <Text bold block size={textSize}>
                      {' '}
                      {currentTerm?.session.name}{' '}
                    </Text>
                  </Box>
                </Box>
                <Box />
                <PermissionChecker permission={sessionCreate_P}>
                  <Box align="right">
                    <Button
                      block
                      className="first_step"
                      color={Theme.PrimaryYellow}
                      fontColor={Theme.PrimaryFontColor}
                      style={{ marginBottom: '20px' }}
                      onClick={() => {
                        if (termList.length > 0) handleCreateSessionModal(createSessionModal);
                        else warn();
                      }}
                    >
                      Create Session
                    </Button>
                  </Box>
                </PermissionChecker>
              </Grid>
              {currentSession?.length > 0 && (
                <Media query="(max-width: 480px)">
                  {(matches) => {
                    return matches ? (
                      <Fragment>
                        {currentSession
                          .sort(
                            (a, b) =>
                              a.school_term_definition.definition_order -
                              b.school_term_definition.definition_order,
                          )
                          .map((term, index) => {
                            return (
                              <ProfileCard key={index}>
                                <Box
                                  pad="15px"
                                  style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                                >
                                  <Grid sm="auto max-content">
                                    <Box>
                                      <Text block size={Theme.Paragraph}>
                                        {term.school_term_definition.name}
                                      </Text>
                                      <Spacer space={8} />
                                      <Text size={Theme.Small} color="#707070">
                                        {' '}
                                        {moment(term.start_date).format('YYYY-MM-DD')} ——{' '}
                                        {moment(term.end_date).format('YYYY-MM-DD')}{' '}
                                      </Text>
                                    </Box>
                                    <Box>
                                      {term.current_term ? (
                                        <StatusIndicator
                                          compound={true}
                                          color={Theme.PrimaryGreen}
                                          label="Current Term"
                                        />
                                      ) : (
                                        '--/--'
                                      )}
                                    </Box>
                                  </Grid>
                                </Box>
                                <Box pad="15px">
                                  <Grid sm="1fr 1fr">
                                    {!term.initialized ? (
                                      <PermissionChecker permission={sessionUpdate_P}>
                                        <Button
                                          disabled={term.current_term}
                                          onClick={() => {
                                            setActiveTerm(term);
                                            setInitalizeTermModal(!initalizeTermModal);
                                          }}
                                          spaceRight
                                          color={Theme.PrimaryFontColor}
                                          fontColor="#fff"
                                          height="35"
                                          style={{ width: '100%' }}
                                          className="second_step"
                                        >
                                          Configure
                                        </Button>
                                      </PermissionChecker>
                                    ) : (
                                      <PermissionChecker permission={sessionUpdate_P}>
                                        <Button
                                          onClick={() => history(`/term-profile/${term.term_id}`)}
                                          progress={buttonLoading}
                                          fontColor="#fff"
                                          height="35"
                                          spaceRight
                                          className="third_step"
                                          style={{ width: '100%' }}
                                        >
                                          Settings
                                        </Button>
                                      </PermissionChecker>
                                    )}

                                    <PermissionChecker
                                      permission={
                                        term.initialized && !term.current_term && sessionUpdate_P
                                      }
                                    >
                                      <Button
                                        className="fourth_step"
                                        onClick={() => onSetCurrentTerm(term)}
                                        progress={buttonLoading}
                                        fontColor="#fff"
                                        height="35"
                                        color={Theme.PrimaryGreen}
                                        style={{ width: '100%' }}
                                      >
                                        Set As Current
                                      </Button>
                                    </PermissionChecker>
                                  </Grid>
                                </Box>
                              </ProfileCard>
                            );
                          })}
                      </Fragment>
                    ) : (
                      <Box margin="30px 0 0 0">
                        <Table cellPad="12px 15px">
                          <table>
                            <thead style={{ border: 'none' }}>
                              <tr>
                                <th>Term</th>
                                <th>Timeframe</th>
                                <th></th>
                                <th>Status</th>
                                <th>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {currentSession
                                .sort(
                                  (a, b) =>
                                    a.school_term_definition.definition_order -
                                    b.school_term_definition.definition_order,
                                )
                                .map((term) => {
                                  return (
                                    <Fragment key={term.term_id}>
                                      <tr
                                        style={{
                                          border: 'none',
                                          borderBottom: `1px solid #F2F2F2`,
                                        }}
                                      >
                                        <td>
                                          <Text bold size="14px">
                                            {' '}
                                            {term.school_term_definition.name}{' '}
                                          </Text>
                                        </td>
                                        <td
                                          // @ts-ignore
                                          colSpan="1"
                                        >
                                          <Text>
                                            {' '}
                                            {moment(term.start_date).format('YYYY-MM-DD')} ——{' '}
                                            {moment(term.end_date).format('YYYY-MM-DD')}{' '}
                                          </Text>
                                        </td>
                                        <td />
                                        <td>
                                          {term.current_term ? (
                                            <StatusIndicator
                                              color={Theme.PrimaryGreen}
                                              label="Current Term"
                                            />
                                          ) : (
                                            '--/--'
                                          )}
                                        </td>
                                        <td>
                                          {!term.initialized ? (
                                            <Button
                                              disabled={term.current_term}
                                              onClick={() => {
                                                setActiveTerm(term);
                                                setInitalizeTermModal(!initalizeTermModal);
                                              }}
                                              className="second_step"
                                              spaceRight
                                              color={Theme.PrimaryFontColor}
                                              fontColor="#fff"
                                              height="35"
                                            >
                                              Configure
                                            </Button>
                                          ) : (
                                            <Button
                                              onClick={() =>
                                                history(`/term-profile/${term.term_id}`)
                                              }
                                              progress={buttonLoading}
                                              fontColor="#fff"
                                              height="35"
                                              spaceRight
                                              className="third_step"
                                            >
                                              Settings
                                            </Button>
                                          )}
                                          {term.initialized && !term.current_term && (
                                            <Button
                                              className="fourth_step"
                                              onClick={() => onSetCurrentTerm(term)}
                                              progress={buttonLoading}
                                              fontColor="#fff"
                                              height="35"
                                              color={Theme.PrimaryGreen}
                                            >
                                              Set As Current
                                            </Button>
                                          )}
                                        </td>
                                      </tr>
                                      {false && (
                                        <>
                                          <tr
                                            style={{
                                              backgroundColor: Theme.PrimaryFade,
                                              border: 'none',
                                            }}
                                          >
                                            <td>
                                              <Text color={Theme.PrimaryGrey}> Alias Term(s) </Text>
                                            </td>
                                            <td
                                              // @ts-ignore
                                              colSpan="4"
                                            >
                                              <Text color={Theme.PrimaryGrey}>
                                                {' '}
                                                Applied Classes{' '}
                                              </Text>
                                            </td>
                                          </tr>
                                          <tr
                                            style={{
                                              backgroundColor: Theme.PrimaryFade,
                                              border: 'none',
                                            }}
                                          >
                                            <td>
                                              <Text color="#737373"> First semester </Text>
                                            </td>
                                            <td
                                              // @ts-ignore
                                              colSpan="4"
                                            >
                                              <Tag
                                                spaceRight
                                                color={Theme.PrimaryGrey}
                                                style={{ backgroundColor: '#fff' }}
                                                small
                                              >
                                                <Text size="11px" color="#737373">
                                                  Sss 1
                                                </Text>
                                              </Tag>
                                              <Tag
                                                spaceRight
                                                color={Theme.PrimaryGrey}
                                                style={{ backgroundColor: '#fff' }}
                                                small
                                              >
                                                <Text size="11px" color="#737373">
                                                  Sss 2
                                                </Text>
                                              </Tag>
                                            </td>
                                          </tr>
                                        </>
                                      )}
                                    </Fragment>
                                  );
                                })}
                            </tbody>
                          </table>
                        </Table>
                      </Box>
                    );
                  }}
                </Media>
              )}
            </Box>

            {Object.keys(sessionGroups).length > 0 ? (
              Object.keys(sessionGroups)
                .sort(sessionSort)
                .map((item) => (
                  <Box key={item} margin="36px 0 50px 0">
                    <Grid default="minmax(auto, 400px) auto max-content">
                      <Box>
                        <Box>
                          <Text bold block size={textSize}>
                            {' '}
                            {item}{' '}
                          </Text>
                        </Box>
                        {/* <Box margin="10px 0">
                                            <Text block color={Theme.PrimaryGrey}>Date Started</Text>
                                            <Text bold block size="14px"> September 13th 2021 </Text>
                                        </Box> */}
                      </Box>
                      <Box />
                    </Grid>
                    <Media query="(max-width: 480px)">
                      {(matches) => {
                        return matches ? (
                          <Fragment>
                            {sessionGroups[item]
                              ?.sort(
                                (a, b) =>
                                  a.school_term_definition.definition_order -
                                  b.school_term_definition.definition_order,
                              )
                              .map((term) => {
                                return (
                                  <ProfileCard>
                                    <Box
                                      pad="15px"
                                      style={{
                                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                      }}
                                    >
                                      <Grid sm="auto max-content">
                                        <Box>
                                          <Text block size={Theme.Paragraph}>
                                            {term.school_term_definition.name}
                                          </Text>
                                          <Spacer space={8} />
                                          <Text size={Theme.Small} color="#707070">
                                            {' '}
                                            {moment(term.start_date).format('YYYY-MM-DD')} ——{' '}
                                            {moment(term.end_date).format('YYYY-MM-DD')}{' '}
                                          </Text>
                                        </Box>
                                        <Box>
                                          {term.current_term ? (
                                            <StatusIndicator
                                              compound={true}
                                              color={Theme.PrimaryGreen}
                                              label="Current Term"
                                            />
                                          ) : (
                                            '--/--'
                                          )}
                                        </Box>
                                      </Grid>
                                    </Box>
                                    <Box pad="15px">
                                      <Grid sm="1fr 1fr">
                                        {!term.initialized ? (
                                          <Button
                                            disabled={term.current_term}
                                            onClick={() => {
                                              setActiveTerm(term);
                                              setInitalizeTermModal(!initalizeTermModal);
                                            }}
                                            className="second_step"
                                            spaceRight
                                            color={Theme.PrimaryFontColor}
                                            fontColor="#fff"
                                            height="35"
                                            style={{ width: '100%' }}
                                          >
                                            Configure
                                          </Button>
                                        ) : (
                                          <Button
                                            onClick={() => history(`/term-profile/${term.term_id}`)}
                                            progress={buttonLoading}
                                            fontColor="#fff"
                                            height="35"
                                            spaceRight
                                            className="third_step"
                                            style={{ width: '100%' }}
                                          >
                                            Settings
                                          </Button>
                                        )}
                                        {term.initialized && !term.current_term && (
                                          <Button
                                            className="fourth_step"
                                            onClick={() => onSetCurrentTerm(term)}
                                            progress={buttonLoading}
                                            fontColor="#fff"
                                            height="35"
                                            color={Theme.PrimaryGreen}
                                            style={{ width: '100%' }}
                                          >
                                            Set As Current
                                          </Button>
                                        )}
                                      </Grid>
                                    </Box>
                                  </ProfileCard>
                                );
                              })}
                          </Fragment>
                        ) : (
                          <Box margin="30px 0 0 0">
                            <Table cellPad="12px 15px">
                              <table>
                                <thead style={{ border: 'none' }}>
                                  <tr>
                                    <th>Term</th>
                                    <th>Timeframe</th>
                                    <th></th>
                                    <th>Status</th>
                                    <th>Action</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {sessionGroups[item]
                                    ?.sort(
                                      (a, b) =>
                                        a.school_term_definition.definition_order -
                                        b.school_term_definition.definition_order,
                                    )
                                    .map((term) => {
                                      return (
                                        <Fragment key={term.term_id}>
                                          <tr
                                            style={{
                                              border: 'none',
                                              borderBottom: `1px solid #F2F2F2`,
                                            }}
                                          >
                                            <td>
                                              <Text bold size="14px">
                                                {' '}
                                                {term.school_term_definition.name}{' '}
                                              </Text>
                                            </td>
                                            <td
                                              // @ts-ignore
                                              colSpan="1"
                                            >
                                              <Text>
                                                {' '}
                                                {moment(term.start_date).format(
                                                  'YYYY-MM-DD',
                                                )} —— {moment(term.end_date).format('YYYY-MM-DD')}{' '}
                                              </Text>
                                            </td>
                                            <td />
                                            <td>
                                              <Text> - - / - - </Text>
                                            </td>
                                            <td>
                                              {!term.initialized ? (
                                                <Button
                                                  onClick={() => {
                                                    setActiveTerm(term);
                                                    setInitalizeTermModal(!initalizeTermModal);
                                                  }}
                                                  disabled={disableTermConfigButton}
                                                  spaceRight
                                                  progress={buttonLoading}
                                                  color={Theme.PrimaryFontColor}
                                                  fontColor="#fff"
                                                  height="35"
                                                  className="second_step"
                                                >
                                                  Configure
                                                </Button>
                                              ) : (
                                                <Button
                                                  onClick={() =>
                                                    history(`/term-profile/${term.term_id}`)
                                                  }
                                                  progress={buttonLoading}
                                                  fontColor="#fff"
                                                  height="35"
                                                  spaceRight
                                                  className="third_step"
                                                >
                                                  Settings
                                                </Button>
                                              )}
                                              {term.initialized && (
                                                <Button
                                                  onClick={() => onSetCurrentTerm(term)}
                                                  progress={buttonLoading}
                                                  fontColor="#fff"
                                                  height="35"
                                                  color={Theme.PrimaryGreen}
                                                  className="fourth_step"
                                                >
                                                  Set As Current
                                                </Button>
                                              )}
                                            </td>
                                          </tr>
                                          {false && (
                                            <>
                                              <tr
                                                style={{
                                                  backgroundColor: Theme.PrimaryFade,
                                                  border: 'none',
                                                }}
                                              >
                                                <td>
                                                  <Text color={Theme.PrimaryGrey}>
                                                    {' '}
                                                    Alias Term(s){' '}
                                                  </Text>
                                                </td>
                                                <td
                                                  // @ts-ignore
                                                  colSpan="4"
                                                >
                                                  <Text color={Theme.PrimaryGrey}>
                                                    {' '}
                                                    Applied Classes{' '}
                                                  </Text>
                                                </td>
                                              </tr>
                                              <tr
                                                style={{
                                                  backgroundColor: Theme.PrimaryFade,
                                                  border: 'none',
                                                }}
                                              >
                                                <td>
                                                  <Text color="#737373"> First semester </Text>
                                                </td>
                                                <td
                                                  // @ts-ignore
                                                  colSpan="4"
                                                >
                                                  <Tag
                                                    spaceRight
                                                    color={Theme.PrimaryGrey}
                                                    style={{ backgroundColor: '#fff' }}
                                                    small
                                                  >
                                                    <Text size="11px" color="#737373">
                                                      Sss 1
                                                    </Text>
                                                  </Tag>
                                                  <Tag
                                                    spaceRight
                                                    color={Theme.PrimaryGrey}
                                                    style={{ backgroundColor: '#fff' }}
                                                    small
                                                  >
                                                    <Text size="11px" color="#737373">
                                                      Sss 2
                                                    </Text>
                                                  </Tag>
                                                </td>
                                              </tr>
                                            </>
                                          )}
                                        </Fragment>
                                      );
                                    })}
                                </tbody>
                              </table>
                            </Table>
                          </Box>
                        );
                      }}
                    </Media>
                  </Box>
                ))
            ) : (
              <Box>
                <EmptyState
                  type="documents"
                  title="There are no configured sessions."
                  action={
                    <PermissionChecker permission={sessionCreate_P}>
                      <Box align="center">
                        <Button
                          block
                          className="first_step"
                          color={Theme.PrimaryYellow}
                          fontColor={Theme.PrimaryFontColor}
                          style={{ marginBottom: '20px' }}
                          onClick={() => {
                            if (termList.length > 0) handleCreateSessionModal(createSessionModal);
                            else warn();
                          }}
                        >
                          Create Session
                        </Button>
                      </Box>
                    </PermissionChecker>
                  }
                />
              </Box>
            )}
          </>
        )}
      </Box>

      <CreateSession
        open={createSessionModal}
        onClose={() => handleCreateSessionModal(createSessionModal)}
        initializedSessions={allExistingTerms
          ?.filter(({ initialized }) => initialized)
          .map((x) => x.session.id)}
        termList={termList}
        createSession={createSession}
        loading={buttonLoading}
      />

      {activeTerm && (
        <TermProvider
          activeTerm={activeTerm}
          currentTermLoading={buttonLoading}
          setAsCurrent={() => {
            onSetCurrentTerm(activeTerm);
            onModalClose();
          }}
        >
          <InitalizeTerm open={initalizeTermModal} onClose={onModalClose} />
        </TermProvider>
      )}
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  termDefinitionList: selectTermDefinition,
  buttonLoading: selectButtonLoading,
  loading: selectIsLoading,
  createSessionModal: selectCreateSessionModal,
  allExistingTerms: selectAllExistingTerms,
});

const mapDispatchToProps = (dispatch) => ({
  handleCreateSessionModal: (data) => dispatch(handleCreateSessionModal(data)),
  createSession: (data) => dispatch(createNewSessionStart(data)),
  fetchAllExistingTerms: () => dispatch(fetchAllExistingTermsStart()),
  setCurrentTerm: (data) => dispatch(setCurrentTermStart(data)),
  fetchAllTermDefinitions: () => dispatch(fetchAllTermDefStart()),
});

export default connect(mapStateToProps, mapDispatchToProps)(InitializeSessionAndTerm);
