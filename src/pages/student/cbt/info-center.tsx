import { Avatar, Badge, Box, Button, EmptyState, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import Taken_paper from 'assets/take_paper.svg';
import { Theme } from 'config/theme';
import {
  ExamDto,
  Instruction,
  QuestionDto,
  StudentLiteDto,
  StudentPaperDto,
  SubjectDto,
} from 'generated';
import moment from 'moment';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateGlobalState } from 'redux/global-store/actions';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { nameOrder, scrollToId } from 'utils/utils';

const showDate = (date) => {
  return moment(date).format('ddd, MMM Do YYYY');
};

type ModiPaperDto = {
  start_time: moment.Moment;
  date_created?: string;
  duration?: number;
  end_date?: string;
  id?: string;
  instruction?: Instruction;
  name?: string;
  questions?: Array<QuestionDto>;
  start_date?: string;
  subject?: SubjectDto;
};

const InfoCenter = ({ schoolInfo }) => {
  const dispatch = useDispatch();
  const history = useNavigate();

  const signOut = useCallback(() => {
    dispatch(
      updateGlobalState({
        activeStudent: undefined,
        activeExam: undefined,
        activePaper: undefined,
        lastViewedQuestionId: '',
        activePaperAnswers: undefined,
        activePaperDuration: undefined,
        activePaperEndTime: undefined,
        activePaperStartTime: undefined,
        hasSubmittedFinal: false,
      }),
    );
  }, [dispatch]);

  const student: StudentLiteDto = useAppSelector((state) => state.global.activeStudent);
  const exam: ExamDto = useAppSelector((state) => state.global.activeExam);
  const submittedPapers: StudentPaperDto[] = useAppSelector(
    (state) => state.global.activeStudentSubmittedPapers,
  );

  useEffect(() => {
    if (!student) {
      signOut();
      history('/student-login');
    }
  }, [student, history, signOut]);

  const studentName = nameOrder({ data: student });
  const papers = useMemo(
    () =>
      exam?.papers
        ?.map((paper) => {
          const now = moment(paper.start_date).format('YYYY-MM-DD');
          const date = now + ' ' + paper.start_time;
          const startTime = moment(`${date}`);
          return {
            ...paper,
            start_time: startTime,
          };
        })
        .sort((a, b) => (a.start_time.isAfter(b.start_time) ? 1 : -1)),
    [exam],
  );

  const todayPapers =
    papers?.filter(
      (paper) =>
        moment(paper.start_date).isSameOrBefore(moment(), 'day') &&
        moment(paper.end_date).isSameOrAfter(moment(), 'day'),
    ) || [];
  const futurePapers =
    papers?.filter((paper) => moment(paper.start_date).isAfter(moment(), 'day')) || [];

  const structurePapers = () => {
    const obj = {};
    futurePapers.forEach((paper) => {
      const key = paper.start_time.format('YYYY-MM-DD');
      if (obj[key]) {
        obj[key] = [...obj[key], paper];
      } else {
        obj[key] = [paper];
      }
    });
    return obj;
  };

  const structuredFuturePapers: any = structurePapers();

  const notTakenPapers = useMemo(
    () =>
      papers?.filter((paper) => !submittedPapers?.find((item) => item.paper?.id === paper.id)) ??
      [],
    [submittedPapers, papers],
  );

  const [currentPaper, setCurrentPaper] = useState<ModiPaperDto>();
  useEffect(() => {
    if (notTakenPapers?.length > 0) {
      setCurrentPaper(notTakenPapers[0]);
    }
  }, [notTakenPapers]);
  const start = currentPaper?.start_time;
  const end = currentPaper?.start_time.add(currentPaper?.duration, 'minutes');

  const shouldShowButton = currentPaper ? moment().isBetween(start, end) : false;

  return (
    <Box>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <>
              <Box margin="auto 5%">
                <Box margin="15px auto" display="flex" style={{ alignItems: 'center' }}>
                  <Avatar
                    round
                    size="40px"
                    src={schoolInfo?.basic_school_information_dto?.logo || ''}
                    name={schoolInfo?.basic_school_information_dto?.school_name || ''}
                  />
                  <Box margin="0 0 0 10px">
                    <Text size={Theme.Paragraph} bold block>
                      {schoolInfo?.basic_school_information_dto?.school_name || ''}
                    </Text>
                    <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                      {' '}
                      {schoolInfo?.basic_school_information_dto?.motto}
                    </Text>
                  </Box>
                </Box>

                <Box margin="80px 0" align="center" id="student-info">
                  <Avatar round size="60px" src={student?.profile_pic} name={studentName} />
                  <Box margin="30px 0 0">
                    <Text bold block size={Theme.H6}>
                      {studentName}
                    </Text>
                    <Spacer />
                    <Text block size={Theme.Paragraph}>
                      {student?.student_id}
                    </Text>
                    <Spacer />
                    <Text block size={Theme.Paragraph}>
                      {exam?.class_level?.name} ({exam?.class_level?.short_name})
                    </Text>
                  </Box>
                  <Box margin="30px 0 0">
                    {(notTakenPapers || []).length > 0 && (
                      <>
                        {currentPaper && (
                          <Text block>
                            {(currentPaper?.start_time.diff(moment(), 'minutes') || 0) > 1 ? (
                              <>
                                Your next paper <b>{currentPaper?.name}</b> starts in{' '}
                                {currentPaper?.start_time.diff(moment(), 'minutes')} minute(s), get
                                ready
                              </>
                            ) : (
                              <>
                                Your paper <b>{currentPaper?.name}</b> has started.
                              </>
                            )}
                          </Text>
                        )}
                      </>
                    )}
                    <Spacer space="17px" />
                    {currentPaper?.id ? (
                      <Button
                        spaceTop
                        spaceRight
                        color={Theme.PrimaryYellow}
                        fontColor={Theme.PrimaryFontColor}
                        onClick={() => history(`/paper-instructions/${currentPaper?.id}`)}
                      >
                        <Text> Take paper </Text>
                      </Button>
                    ) : null}
                    <Button
                      onClick={signOut}
                      spaceTop
                      pale
                      color={Theme.PrimaryGrey}
                      fontColor={Theme.PrimaryGrey}
                    >
                      <Text> Sign Out </Text>
                    </Button>
                  </Box>
                </Box>

                <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
                  {exam?.instruction?.data?.length > 0 && (
                    <>
                      <Box pad="40px 0 20px">
                        <Text bold> General Instructions </Text>
                      </Box>
                      <Box>
                        <ol style={{ margin: '0 0 0 -24px' }}>
                          {exam?.instruction?.data?.map((instruction, index) => (
                            <li key={index} style={{ margin: '10px 0' }}>
                              <Text>{instruction}</Text>
                            </li>
                          ))}
                        </ol>
                      </Box>
                    </>
                  )}
                </Box>
              </Box>

              {/* calendar view */}
              <Box
                margin="30px 0 0"
                height="auto"
                background="#fff"
                style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
              >
                <Box>
                  <Box
                    background="#fff"
                    pad="20px 30px"
                    style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                  >
                    <Text size={Theme.H6} bold>
                      {exam?.name}
                    </Text>
                  </Box>
                  <Grid default="1fr 1fr 1fr" sm="1fr" gap="0">
                    <Box
                      background="#fff"
                      style={{
                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                      }}
                      pad="23px 30px"
                    >
                      <Text size="14">
                        {showDate(exam?.start_date)} — {showDate(exam?.end_date)}
                      </Text>
                      <Text bold block uppercase size="10px" color={Theme.PrimaryGrey}>
                        Start & End Date
                      </Text>
                    </Box>
                  </Grid>
                  <Grid sm="1fr 1fr" gap="0">
                    <Box
                      background="#fff"
                      style={{
                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                      }}
                      pad="23px 30px"
                    >
                      <Text size="14"> {exam?.papers?.length || 0} Paper(s) </Text>
                      <Text bold block uppercase size="10px" color={Theme.PrimaryGrey}>
                        No. of Papers
                      </Text>
                    </Box>
                    <Box
                      background="#fff"
                      pad="23px 30px"
                      style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                    >
                      <Text size="14"> {exam?.class_level?.short_name} </Text>
                      <Text bold block uppercase size="10px" color={Theme.PrimaryGrey}>
                        Assigned Class
                      </Text>
                    </Box>
                  </Grid>
                </Box>

                <Box style={{ overflow: 'auto' }}>
                  <Box width="85%" margin="auto">
                    {/* paper list */}
                    <Box margin="30px 0">
                      <Box pad="0 0 50px">
                        <Text size="14px">Today {moment().format('Do /YY')}</Text>
                      </Box>
                      {todayPapers.length ? (
                        todayPapers.map((paper) => {
                          const hasSubmitted = submittedPapers?.find(
                            (item) => item.paper?.id === paper.id,
                          )
                            ? true
                            : false;
                          const color = hasSubmitted ? Theme.PrimaryGrey : undefined;
                          const isActive = currentPaper?.id === paper?.id;
                          return (
                            <Box
                              key={paper.id}
                              margin="0 0 30px"
                              pad="10px"
                              style={
                                isActive
                                  ? {
                                      background: `${Theme.PrimaryColor}20`,
                                      borderRadius: Theme.SecondaryRadius,
                                      border: `0.5px solid ${Theme.PrimdaryColor}`,
                                    }
                                  : {
                                      cursor: 'pointer',
                                    }
                              }
                              onClick={
                                hasSubmitted
                                  ? () => {}
                                  : () => {
                                      setCurrentPaper(paper);
                                      scrollToId('student-info');
                                    }
                              }
                            >
                              <Grid
                                default="max-content minmax(auto, 200px) max-content auto"
                                sm="max-content minmax(auto, 200px) max-content"
                                gap="10px"
                                alignItems="center"
                              >
                                <Box>
                                  <Text color={color}>{paper.start_time.format('HH:mm')}</Text>
                                </Box>
                                <Box display="flex" style={{ alignItems: 'center' }}>
                                  <Box>
                                    <img src={Taken_paper} />
                                  </Box>
                                  <Box margin="0 10px">
                                    <Text block bold color={color}>
                                      {paper.name}
                                    </Text>
                                    <Text size="11px" color={color}>
                                      {paper.questions?.length} question(s)
                                    </Text>
                                  </Box>
                                </Box>
                                <Box pad="0 20px" align="right">
                                  <Text color={color}>
                                    <i className="saf-fi-rr-time-half-past" /> {paper.duration} mins
                                  </Text>
                                  <Spacer space={5} />
                                  <Box>
                                    {hasSubmitted ? (
                                      <Badge
                                        color={Theme.PrimaryGreen}
                                        label={
                                          <Text style={{ textTransform: 'capitalize' }}>Taken</Text>
                                        }
                                      />
                                    ) : (
                                      <Badge
                                        color={Theme.PrimaryYellow}
                                        label={
                                          <Text style={{ textTransform: 'capitalize' }}>
                                            Not Taken
                                          </Text>
                                        }
                                      />
                                    )}
                                  </Box>
                                </Box>
                              </Grid>
                            </Box>
                          );
                        })
                      ) : (
                        <>
                          <EmptyState type="documents" title="You have no papers today." />
                        </>
                      )}
                    </Box>

                    {Object.keys(structuredFuturePapers).length > 0 &&
                      Object.keys(structuredFuturePapers).map((item) => {
                        const papers = structuredFuturePapers[item];
                        return (
                          <Box key={item} margin="50px 0 30px">
                            <Box pad="0 0 50px">
                              <Text color={Theme.PrimaryGrey} size="14px">
                                {moment(item).format('dddd, MMMM Do YYYY')}
                              </Text>
                            </Box>

                            {papers.map((paper) => (
                              <Box key={paper.id} margin="0 0 30px">
                                <Grid
                                  default="max-content minmax(auto, 200px) max-content auto"
                                  sm="max-content minmax(auto, 200px) max-content"
                                  gap="10px"
                                  alignItems="center"
                                >
                                  <Box>
                                    <Text color={Theme.PrimaryGrey}>
                                      {paper.start_time.format('HH:mm')}
                                    </Text>
                                  </Box>
                                  <Box display="flex" style={{ alignItems: 'center' }}>
                                    <Box>
                                      <img src={Taken_paper} />
                                    </Box>
                                    <Box margin="0 10px">
                                      <Text block bold color={Theme.PrimaryGrey}>
                                        {paper.name}
                                      </Text>
                                      <Spacer space={5} />
                                      <Text size="11px" color={Theme.PrimaryGrey}>
                                        {paper.questions?.length} question(s)
                                      </Text>
                                    </Box>
                                  </Box>
                                  <Box pad="0 20px" align="right">
                                    <Text color={Theme.PrimaryGrey}>
                                      <i className="saf-fi-rr-time-half-past" /> {paper.duration}{' '}
                                      mins
                                    </Text>
                                    <Spacer space={5} />
                                    <Box>
                                      <Badge
                                        color={Theme.PrimaryYellow}
                                        label={
                                          <Text style={{ textTransform: 'capitalize' }}>
                                            Not Taken
                                          </Text>
                                        }
                                      />
                                    </Box>
                                  </Box>
                                </Grid>
                              </Box>
                            ))}
                          </Box>
                        );
                      })}
                  </Box>
                </Box>
              </Box>
            </>
          ) : (
            <Grid default="minmax(auto, 60vw) auto" sm="1fr">
              <Box>
                <Box margin="50px 0 0 200px">
                  <Box display="flex" style={{ alignItems: 'center' }}>
                    <Avatar
                      round
                      size="50px"
                      src={schoolInfo?.basic_school_information_dto?.logo || ''}
                      name={schoolInfo?.basic_school_information_dto?.school_name || ''}
                    />
                    <Box margin="0 0 0 10px">
                      <Text size="16px" bold block>
                        {schoolInfo?.basic_school_information_dto?.school_name || ''}
                      </Text>
                      <Text color={Theme.PrimaryGrey}>
                        {' '}
                        {schoolInfo?.basic_school_information_dto?.motto}
                      </Text>
                    </Box>
                  </Box>

                  <Box margin="100px 0">
                    <Avatar round size="100px" src={student?.profile_pic} name={studentName} />
                    <Box margin="30px 0 0">
                      <Text bold block size="20px">
                        {studentName}
                      </Text>
                      <Spacer />
                      <Text block size="16px" color={Theme.PrimaryGrey}>
                        {student?.student_id}
                      </Text>
                      <Spacer />
                      <Text block size="16px" color={Theme.PrimaryGrey}>
                        {exam?.class_level?.name} ({exam?.class_level?.short_name})
                      </Text>
                    </Box>
                    <Box margin="58px 0 0">
                      {(notTakenPapers || []).length > 0 && (
                        <>
                          {currentPaper && (
                            <Text block>
                              {(currentPaper?.start_time.diff(moment(), 'minutes') || 0) > 1 ? (
                                <>
                                  Your next paper <b>{currentPaper?.name}</b> starts in{' '}
                                  {currentPaper?.start_time.diff(moment(), 'minutes')} minute(s),
                                  get ready
                                </>
                              ) : (
                                <>
                                  Your paper <b>{currentPaper?.name}</b> has started.
                                </>
                              )}
                            </Text>
                          )}
                        </>
                      )}
                      <Spacer space="17px" />
                      {/* {(notTakenPapers || []).length > 0 && shouldShowButton && (
                  <Button
                    spaceTop
                    spaceRight
                    color={Theme.PrimaryYellow}
                    fontColor={Theme.PrimaryFontColor}
                    onClick={() => history(`/paper-instructions/${currentPaper?.id}`)}
                  >
                    <Text> Take paper </Text>
                  </Button>
                )} */}
                      {currentPaper?.id ? (
                        <Button
                          spaceTop
                          spaceRight
                          color={Theme.PrimaryYellow}
                          fontColor={Theme.PrimaryFontColor}
                          onClick={() => history(`/paper-instructions/${currentPaper?.id}`)}
                        >
                          <Text> Take paper </Text>
                        </Button>
                      ) : null}
                      <Button
                        onClick={signOut}
                        spaceTop
                        pale
                        color={Theme.PrimaryGrey}
                        fontColor={Theme.PrimaryGrey}
                      >
                        <Text> Sign Out </Text>
                      </Button>
                    </Box>
                  </Box>

                  <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
                    {exam?.instruction?.data?.length > 0 && (
                      <>
                        <Box pad="40px 0 20px">
                          <Text bold> General Instructions </Text>
                        </Box>
                        <Box>
                          <ol style={{ margin: '0 0 0 -24px' }}>
                            {exam?.instruction?.data?.map((instruction, index) => (
                              <li key={index} style={{ margin: '10px 0' }}>
                                <Text>{instruction}</Text>
                              </li>
                            ))}
                          </ol>
                        </Box>
                      </>
                    )}
                  </Box>
                </Box>
              </Box>

              {/* calendar view */}
              <Box
                height="100vh"
                background="#fff"
                style={{ borderLeft: `1px solid ${Theme.PrimaryBorderColor}` }}
              >
                <Box>
                  <Box
                    background={Theme.PrimaryBackground}
                    pad="30px"
                    style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                  >
                    <Text size="20px" bold>
                      {exam?.name}
                    </Text>
                  </Box>
                  <Grid default="1fr 1fr 1fr" gap="0">
                    <Box
                      background={Theme.PrimaryBackground}
                      style={{
                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                      }}
                      pad="23px 30px"
                    >
                      <Text size="14">
                        {showDate(exam?.start_date)} — {showDate(exam?.end_date)}
                      </Text>
                      <Text bold block uppercase size="10px" color={Theme.PrimaryGrey}>
                        Start & End Date
                      </Text>
                    </Box>
                    <Box
                      background={Theme.PrimaryBackground}
                      style={{
                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                      }}
                      pad="23px 30px"
                    >
                      <Text size="14"> {exam?.papers?.length || 0} Paper(s) </Text>
                      <Text bold block uppercase size="10px" color={Theme.PrimaryGrey}>
                        No. of Papers
                      </Text>
                    </Box>
                    <Box
                      background={Theme.PrimaryBackground}
                      pad="23px 30px"
                      style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                    >
                      <Text size="14"> {exam?.class_level?.short_name} </Text>
                      <Text bold block uppercase size="10px" color={Theme.PrimaryGrey}>
                        Assigned Class
                      </Text>
                    </Box>
                  </Grid>
                </Box>

                <Box style={{ overflow: 'auto' }}>
                  <Box width="85%" margin="auto">
                    {/* paper list */}
                    <Box margin="30px 0">
                      <Box pad="0 0 50px">
                        <Text size="14px">Today {moment().format('Do /YY')}</Text>
                      </Box>
                      {todayPapers.length ? (
                        todayPapers.map((paper) => {
                          const hasSubmitted = submittedPapers?.find(
                            (item) => item.paper?.id === paper.id,
                          )
                            ? true
                            : false;
                          const color = hasSubmitted ? Theme.PrimaryGrey : undefined;

                          const isActive = currentPaper?.id === paper?.id;

                          return (
                            <Box
                              key={paper.id}
                              margin="0 0 30px"
                              pad="10px"
                              style={
                                isActive
                                  ? {
                                      background: `${Theme.PrimaryColor}20`,
                                      borderRadius: Theme.SecondaryRadius,
                                      border: `0.5px solid ${Theme.PrimdaryColor}`,
                                    }
                                  : {
                                      cursor: 'pointer',
                                    }
                              }
                              onClick={() => (hasSubmitted ? {} : setCurrentPaper(paper))}
                            >
                              <Grid
                                default="max-content minmax(auto, 200px) max-content auto"
                                gap="30px"
                                alignItems="center"
                              >
                                <Box>
                                  <Text color={color}>{paper.start_time.format('HH:mm')}</Text>
                                </Box>
                                <Box display="flex" style={{ alignItems: 'center' }}>
                                  <Box>
                                    <img src={Taken_paper} />
                                  </Box>
                                  <Box margin="0 10px">
                                    <Text block bold color={color}>
                                      {paper.name}
                                    </Text>
                                    <Text size="11px" color={color}>
                                      {paper.questions?.length} question(s)
                                    </Text>
                                  </Box>
                                </Box>
                                <Box pad="0 20px">
                                  <Text color={color}>
                                    <i className="saf-fi-rr-time-half-past" /> {paper.duration} mins
                                  </Text>
                                </Box>
                                <Box>
                                  {hasSubmitted ? (
                                    <Badge
                                      color={Theme.PrimaryGreen}
                                      label={
                                        <Text style={{ textTransform: 'capitalize' }}>Taken</Text>
                                      }
                                    />
                                  ) : (
                                    <Badge
                                      color={Theme.PrimaryYellow}
                                      label={
                                        <Text style={{ textTransform: 'capitalize' }}>
                                          Not Taken
                                        </Text>
                                      }
                                    />
                                  )}
                                </Box>
                              </Grid>
                            </Box>
                          );
                        })
                      ) : (
                        <>
                          <EmptyState type="documents" title="You have no papers today." />
                        </>
                      )}
                    </Box>

                    {Object.keys(structuredFuturePapers).length > 0 &&
                      Object.keys(structuredFuturePapers).map((item) => {
                        const papers = structuredFuturePapers[item];
                        return (
                          <Box key={item} margin="50px 0 30px">
                            <Box pad="0 0 50px">
                              <Text color={Theme.PrimaryGrey} size="14px">
                                {moment(item).format('dddd, MMMM Do YYYY')}
                              </Text>
                            </Box>

                            {papers.map((paper) => (
                              <Box key={paper.id} margin="0 0 30px">
                                <Grid
                                  default="max-content minmax(auto, 200px) max-content auto"
                                  gap="30px"
                                  alignItems="center"
                                >
                                  <Box>
                                    <Text color={Theme.PrimaryGrey}>
                                      {paper.start_time.format('HH:mm')}
                                    </Text>
                                  </Box>
                                  <Box display="flex" style={{ alignItems: 'center' }}>
                                    <Box>
                                      <img src={Taken_paper} />
                                    </Box>
                                    <Box margin="0 10px">
                                      <Text block bold color={Theme.PrimaryGrey}>
                                        {paper.name}
                                      </Text>
                                      <Text size="11px" color={Theme.PrimaryGrey}>
                                        {paper.questions?.length} question(s)
                                      </Text>
                                    </Box>
                                  </Box>
                                  <Box pad="0 20px">
                                    <Text color={Theme.PrimaryGrey}>
                                      <i className="saf-fi-rr-time-half-past" /> {paper.duration}{' '}
                                      mins
                                    </Text>
                                  </Box>
                                  <Box>
                                    <Badge
                                      color={Theme.PrimaryYellow}
                                      label={
                                        <Text style={{ textTransform: 'capitalize' }}>
                                          Not Taken
                                        </Text>
                                      }
                                    />
                                  </Box>
                                </Grid>
                              </Box>
                            ))}
                          </Box>
                        );
                      })}
                  </Box>
                </Box>
              </Box>
            </Grid>
          );
        }}
      </Media>
    </Box>
  );
};

export default InfoCenter;
