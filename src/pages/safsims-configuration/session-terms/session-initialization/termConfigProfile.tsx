import {
  Box,
  Button,
  Checkbox,
  Grid,
  Loader,
  Notify,
  PageTitle,
  Spacer,
  Tabs,
  Text,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Theme } from 'config/theme';
import useActiveTab from 'general-hooks/useActiveTab';
import useSchoolType from 'general-hooks/useSchoolType';
import moment from 'moment';
import useGetScoreEntryTimeframeConfig from 'pages/safsims-configuration/classArmProfile/subjectsAssessments/hooks/useGetScoreEntryTimeframeConfig';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  fetchAllArmsStart,
  fetchAllExistingTermsStart,
  fetchClassLevelStart,
  setupTermProfile,
} from 'redux/configuration/actions';
import {
  selectAllExistingTerms,
  selectClassLevelsList,
  selectDataLoading,
  selectListOfArms,
} from 'redux/configuration/selector';
import httpClient from 'utils/http-client';
import { IAllExistingTerm } from '.';
import useUpdateScoreEntryTimeframeConfig from './hooks/useUpdateScoreEntryTimeframe';
import {
  IAssessmentSetting,
  IClassSetting,
  IEarlyYearsSetting,
  IGradeSetting,
  IRatingsSetting,
  ISkillGroupSetting,
  ISkillRatingsSetting,
} from './modal/components/interfaces';
import SubjectTraits from './tabs/SubjectTraits';
import SubjectTraitsRating from './tabs/SubjectTraitsRating';
import AssessmentFormat from './tabs/assessmentFormat';
import AssignClasses from './tabs/assignClasses';
import EarlyYearsTraits from './tabs/earlyYearsTraits';
import GradingFormats from './tabs/gradingFormats';
import useSubjectTraits from './tabs/hooks/useSubjectTraits';
import Ratings from './tabs/ratings';
import SkillGroups from './tabs/skillGroups';
import SkillRatings from './tabs/skillRatings';

const TermConfigProfile = () => {
  const [start_date, setStartDate] = useState<any>(undefined);
  const [end_date, setEndDate] = useState<any>(undefined);
  const [next_term_start_date, setNextDate] = useState<any>(undefined);
  const [mid_term_date, setMidTermDate] = useState<any>(null);
  const [termLoading, setTermLoading] = useState<boolean>(false);

  const { activeTab, reloadTabs } = useActiveTab();

  const location = useLocation();

  const { isScoreAssessment } = useSchoolType();

  const { id: term_id } = useParams();
  const dispatch = useDispatch();
  const history = useNavigate();

  const { scoreEntryEnabled } = useGetScoreEntryTimeframeConfig({ termId: term_id });

  const [useScoreEntryTimeframe, setUseScoreEntryTimeframe] = useState<boolean>();

  useEffect(() => {
    setUseScoreEntryTimeframe(scoreEntryEnabled);
  }, [term_id, scoreEntryEnabled]);

  const {
    isLoading,
    subjectTraitGroups,
    buttonLoading,
    assignedSubjectTraitGroups,
    subjectTraitRating,
    assigningSubjectTraitGroups,
    fetchAllSubjectTraitGroups,
    fetchAssignedSubjectTraitGroups,
    fetchSubjectTraitRating,
  } = useSubjectTraits({ term_id });

  const { updateScoreEntryTimeframeConfig } = useUpdateScoreEntryTimeframeConfig();

  const [dateRangeSettings, setDateRangeSettings] = useState<IAllExistingTerm | undefined>(
    undefined,
  );
  const [earlyYearsSettings, setEarlyYearsSettings] = useState<IEarlyYearsSetting[]>([]);
  const [gradeSettings, setGradeSettings] = useState<IGradeSetting[]>([]);
  const [assessmentSettings, setAssessmentSettings] = useState<IAssessmentSetting[]>([]);
  const [classSettings, setClassSettings] = useState<IClassSetting[]>([]);
  const [ratingsSettings, setRatingsSettings] = useState<IRatingsSetting[]>([]);
  const [skillGroupSettings, setSkillGroupSettings] = useState<ISkillGroupSetting[]>([]);
  const [skillRatingsSettings, setSkillRatingsSettings] = useState<ISkillRatingsSetting[]>([]);

  const data = useMemo(
    () => ({
      id: term_id,
      dateCallback: setDateRangeSettings,
      earlyCallback: setEarlyYearsSettings,
      gradeCallback: setGradeSettings,
      assessmentCallback: setAssessmentSettings,
      classCallback: setClassSettings,
      ratingsCallback: setRatingsSettings,
      skillGroupCallback: setSkillGroupSettings,
      skillRatingsCallback: setSkillRatingsSettings,
    }),
    [term_id],
  );

  useEffect(() => {
    dispatch(setupTermProfile(data));
    dispatch(fetchAllArmsStart());
    dispatch(fetchClassLevelStart());
    dispatch(fetchAllExistingTermsStart());
    fetchAllSubjectTraitGroups();
    fetchAssignedSubjectTraitGroups();
    fetchSubjectTraitRating();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, data]);

  const arms = useSelector(selectListOfArms);
  const allTerms = useSelector(selectAllExistingTerms);
  const loading = useSelector(selectDataLoading);
  const levelList = useSelector(selectClassLevelsList);
  const allLevels = useMemo(
    () =>
      levelList.map((item) => ({
        ...item,
        class_level_id: item.id,
        value: item.id,
        label: item.short_name,
        early_years: item.early_years,
      })),
    [levelList],
  );

  useEffect(() => {
    const term = allTerms?.find((i) => i.term_id === term_id);
    setDateRangeSettings(term);
    if (term?.start_date && term?.end_date) {
      const startdate = moment(term.start_date);
      const enddate = moment(term.end_date);
      const nextdate = moment(term.next_term_start_date);
      const midTermDate = moment(term?.mid_term_date);
      setStartDate(startdate);
      setEndDate(enddate);
      setNextDate(nextdate);
      setMidTermDate(midTermDate);
    }
  }, [allTerms, term_id]);

  const save = () => {
    setTermLoading(true);
    const obj = {
      session_id: dateRangeSettings?.session.id,
      start_date,
      end_date,
      mid_term_date,
      next_term_start_date,
      current_term: dateRangeSettings?.current_term,
      initialized: true,
    };
    httpClient
      .put(`/terms/${term_id}`, obj)
      .then((res) => {
        const ref = res.data;
        setTermLoading(false);
        Notify('Your changes have been saved.');
      })
      .catch((e) => {
        setTermLoading(false);
        Notify(e.message, { status: 'error' });
      });
  };

  const handleScoreEntryTimeframeToggle = (e) => {
    e.stopPropagation();
    setUseScoreEntryTimeframe(!useScoreEntryTimeframe);

    const payload = {
      enabled: e.target.checked ? true : false,
      term_id: term_id as string,
    };
    updateScoreEntryTimeframeConfig(payload);
  };

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}>Term Configuration Profile</Text>{' '}
      </PageTitle>

      <BreadCrumbs
        links={[{ path: `/sessions-and-terms`, text: 'Sessions-and-terms' }]}
        last={`${dateRangeSettings?.school_term_definition?.name} ${dateRangeSettings?.session.name}`}
      />

      <Box
        round
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
        }}
      >
        <Box
          pad="0 20px"
          display="flex"
          style={{
            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
            justifyContent: 'space-between',
          }}
        >
          <Box display="flex">
            <Box margin="20px 0">
              <Text block color={Theme.PrimaryGrey}>
                Term Name{' '}
              </Text>
              <Spacer space="10px" />
              <Text block bold size="14px" color={Theme.PrimaryFontColor}>
                {dateRangeSettings?.school_term_definition?.name}
              </Text>
            </Box>
            <Box margin="20px">
              <Text block color={Theme.PrimaryGrey}>
                Session{' '}
              </Text>
              <Spacer space="10px" />
              <Text block bold size="14px" color={Theme.PrimaryFontColor}>
                {dateRangeSettings?.session.name}
              </Text>
            </Box>
          </Box>
          {isScoreAssessment && (
            <Box margin="20px">
              <Checkbox
                label="Use score entry timeframe"
                checked={useScoreEntryTimeframe === true}
                onChange={(e) => handleScoreEntryTimeframeToggle(e)}
                size="15px"
              />
            </Box>
          )}
        </Box>
        <Box pad="0 20px">
          <Grid
            default="auto max-content"
            sm="1fr"
            style={{ marginTop: '30px' }}
            alignItems="center"
          >
            <Box>
              <Grid
                default="minmax(auto, 300px) minmax(auto, 300px) minmax(auto, 300px) minmax(auto, 300px) max-content"
                alignItems="center"
              >
                <Box>
                  <DatePicker
                    width="100%"
                    label="Term Start Date"
                    onChange={(val) => setStartDate(moment(val))}
                    value={start_date}
                  />
                </Box>
                <Box>
                  <DatePicker
                    width="100%"
                    label="Term End Date"
                    onChange={(val) => setEndDate(moment(val))}
                    value={end_date}
                  />
                </Box>
                <Box>
                  <DatePicker
                    width="100%"
                    label="Next Term Start Date"
                    onChange={(val) => setNextDate(moment(val))}
                    value={next_term_start_date}
                  />
                </Box>
                <Box>
                  <DatePicker
                    width="100%"
                    label="Mid Term Date"
                    onChange={(val) => setMidTermDate(moment(val))}
                    value={mid_term_date}
                  />
                </Box>
                {dateRangeSettings && (
                  <Box>
                    <Button
                      onClick={() => save()}
                      height={37}
                      // style={{ marginTop: '25px' }}
                      progress={termLoading}
                    >
                      {' '}
                      Update{' '}
                    </Button>
                  </Box>
                )}
              </Grid>
            </Box>
            {useScoreEntryTimeframe && (
              <Box>
                <Button
                  onClick={() => history(`/term-profile/score-entry-timeframe/${term_id}`)}
                  color={Theme.PrimaryYellow}
                  fontColor={Theme.PrimaryFontColor}
                  style={{ width: '100%' }}
                >
                  <Text>Score entry timeframe</Text>
                </Button>
              </Box>
            )}
          </Grid>
        </Box>
      </Box>

      <Spacer space="50px" />
      <Box>
        {!reloadTabs && (
          <Tabs activeTab={activeTab} padContent="35px 0 0 0">
            <div
              // @ts-ignore
              label="Assign Classes"
              persist={false}
            >
              {loading ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <AssignClasses classSettings={classSettings} arms={arms} term_id={term_id} />
              )}
            </div>

            {isScoreAssessment ? (
              <div
                // @ts-ignore
                label="Formats"
                persist={false}
              >
                <Tabs
                  mode="segmented"
                  highlightColor={Theme.PrimaryColor}
                  color={Theme.PrimaryColor}
                  labelColor={Theme.PrimaryColor}
                  padContent="10px 0"
                >
                  <div
                    // @ts-ignore
                    label="Grading Format"
                    persist={false}
                  >
                    {loading ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      <GradingFormats
                        gradeSettings={gradeSettings}
                        term_id={term_id}
                        levels={allLevels}
                      />
                    )}
                  </div>
                  <div
                    // @ts-ignore
                    label="Assessment Format"
                    persist={false}
                  >
                    {loading ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      <AssessmentFormat
                        assessmentSettings={assessmentSettings}
                        term_id={term_id}
                        levels={allLevels}
                      />
                    )}
                  </div>
                </Tabs>
              </div>
            ) : null}
            {isScoreAssessment && (
              <div
                // @ts-ignore
                label="Early Years"
                persist={false}
              >
                <Tabs
                  mode="segmented"
                  highlightColor={Theme.PrimaryColor}
                  color={Theme.PrimaryColor}
                  labelColor={Theme.PrimaryColor}
                  padContent="10px 0"
                >
                  <div
                    // @ts-ignore
                    label="Traits"
                    persist={false}
                  >
                    {loading ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      <EarlyYearsTraits
                        earlyYearsSettings={earlyYearsSettings}
                        term_id={term_id}
                        levels={allLevels}
                      />
                    )}
                  </div>
                  <div
                    // @ts-ignore
                    label="Rating"
                    persist={false}
                  >
                    {loading ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      <Ratings
                        ratingsSettings={ratingsSettings}
                        term_id={term_id}
                        levels={allLevels}
                      />
                    )}
                  </div>
                </Tabs>
              </div>
            )}
            {isScoreAssessment && (
              <div
                // @ts-ignore
                label="Skills"
                persist={false}
              >
                <Tabs
                  mode="segmented"
                  highlightColor={Theme.PrimaryColor}
                  color={Theme.PrimaryColor}
                  labelColor={Theme.PrimaryColor}
                  padContent="10px 0"
                >
                  <div
                    // @ts-ignore
                    label="Skill Groups"
                    persist={false}
                  >
                    {loading ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      <SkillGroups
                        skillGroupSettings={skillGroupSettings}
                        term_id={term_id}
                        levels={allLevels}
                      />
                    )}
                  </div>
                  <div
                    // @ts-ignore
                    label="Skill Ratings"
                    persist={false}
                  >
                    {loading ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      <SkillRatings
                        skillRatingsSettings={skillRatingsSettings}
                        term_id={term_id}
                        levels={allLevels}
                      />
                    )}
                  </div>
                </Tabs>
              </div>
            )}
            {isScoreAssessment && (
              <div
                // @ts-ignore
                label="Subject Traits"
                persist={false}
              >
                <Tabs
                  mode="segmented"
                  highlightColor={Theme.PrimaryColor}
                  color={Theme.PrimaryColor}
                  labelColor={Theme.PrimaryColor}
                  padContent="10px 0"
                >
                  <div
                    // @ts-ignore
                    label="Traits"
                    persist={false}
                  >
                    {isLoading ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      // @ts-ignore
                      <SubjectTraits
                        subjectTraitGroups={subjectTraitGroups}
                        buttonLoading={buttonLoading}
                        assignedSubjectTraitGroups={assignedSubjectTraitGroups}
                        assigningSubjectTraitGroups={assigningSubjectTraitGroups}
                        term_id={term_id}
                      />
                    )}
                  </div>
                  <div
                    // @ts-ignore
                    label="Ratings"
                    persist={false}
                  >
                    {loading ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      <SubjectTraitsRating
                        skillRatingsSettings={subjectTraitRating}
                        term_id={term_id}
                        levels={allLevels}
                      />
                    )}
                  </div>
                </Tabs>
              </div>
            )}
          </Tabs>
        )}
      </Box>
    </Box>
  );
};

export default TermConfigProfile;
