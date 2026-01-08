import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setupTermProfile } from 'redux/configuration/actions';
import { selectCurrentTerm } from 'redux/configuration/selector';

interface IProps {
  dateRangeSettings: any;
  classSettings: any;
  gradeSettings: any;
  skillGroupSettings: any;
  skillRatingsSettings: any;
  earlyYearsSettings: any;
  ratingsSettings: any;
  assessmentSettings: any;
}

const prepPayload = ({
  dateRangeSettings = {},
  classSettings,
  gradeSettings,
  skillGroupSettings,
  skillRatingsSettings,
  earlyYearsSettings,
  ratingsSettings,
  assessmentSettings,
}: IProps) => {
  const termFormat =
    Object.keys(dateRangeSettings).length > 0
      ? {
          session_id: dateRangeSettings.session.id,
          start_date: dateRangeSettings.start_date,
          end_date: dateRangeSettings.end_date,
          next_term_start_date: dateRangeSettings.next_term_start_date,
          current_term: dateRangeSettings.current_term,
          initialized: true,
          term_id: dateRangeSettings.term_id,
        }
      : {};

  const term_id = dateRangeSettings?.term_id;

  const levels = classSettings?.map((item) => ({
    class_level_id: item.id,
    term_id,
    arm_ids: item?.arms?.map((arm) => arm.id),
  }));

  const gradeFormats = gradeSettings?.map((format) => ({
    grading_format_id: format.id,
    term_id,
    class_level_ids: format.class_levels?.map((level) => level.class_level_id),
  }));

  const skillGroups: any = [];
  const i = skillGroupSettings?.forEach((x) => {
    const j = x.class_levels?.forEach((y) => {
      skillGroups.push({
        class_level_id: y.class_level_id,
        skill_group_id: x.id,
        term_id,
      });
    });
  });

  const skillRatings = skillRatingsSettings;

  const traitArr: any = [];
  earlyYearsSettings.map((format) => {
    format.class_levels.map((item) => {
      traitArr.push({
        term_id,
        trait_group_id: format.trait_group.id,
        class_level_id: item.class_level_id,
      });
    });
  });
  const earlyYearsFormats = traitArr;

  const ratingsArr: any = [];
  ratingsSettings.map((format) => {
    format.class_levels.map((item) => {
      ratingsArr.push({
        term_id,
        trait_rating_id: format.trait_rating.id,
        class_level_id: item.class_level_id,
      });
    });
  });
  const ratingsFormats = ratingsArr;

  const assessmentArr: any = [];
  assessmentSettings.map((format) => {
    format.assessment_format.class_levels.map((item) => {
      assessmentArr.push({
        assessment_format_id: format.assessment_format.id,
        term_id,
        class_level_id: item.class_level_id,
      });
    });
  });
  const assessmentFormats = assessmentArr;

  return {
    termFormat,
    levels,
    gradeFormats,
    earlyYearsFormats,
    ratingsFormats,
    assessmentFormats,
    skillRatings,
    skillGroups,
  };
};

export const useImportSettings = ({ term }) => {
  const currentTerm = useSelector(selectCurrentTerm);
  const [termPayload, setTermPayload] = useState({});
  const [earlyYearsPayload, setEarlyYearsPayload] = useState([]);
  const [gradePayload, setGradePayload] = useState([]);
  const [assessmentPayload, setAssessmentPayload] = useState([]);
  const [classPayload, setClassPayload] = useState([]);
  const [ratingsPayload, setRatingsPayload] = useState([]);
  const [skillGroupPayload, setSkillGroupPayload] = useState([]);
  const [skillRatingsPayload, setSkillRatingsPayload] = useState([]);

  const [dateRangeSettings, setDateRangeSettings] = useState(term);
  const [earlyYearsSettings, setEarlyYearsSettings] = useState([]);
  const [gradeSettings, setGradeSettings] = useState([]);
  const [assessmentSettings, setAssessmentSettings] = useState([]);
  const [classSettings, setClassSettings] = useState([]);
  const [ratingsSettings, setRatingsSettings] = useState([]);
  const [skillGroupSettings, setSkillGroupSettings] = useState([]);
  const [skillRatingsSettings, setSkillRatingsSettings] = useState([]);

  const resetImport = () => {
    setTermPayload({});
    setClassPayload([]);
    setGradePayload([]);
    setEarlyYearsPayload([]);
    setRatingsPayload([]);
    setAssessmentPayload([]);
    setSkillRatingsPayload([]);
    setSkillGroupPayload([]);
    setEarlyYearsSettings([]);
    setGradeSettings([]);
    setAssessmentSettings([]);
    setClassSettings([]);
    setRatingsSettings([]);
    setSkillRatingsSettings([]);
    setSkillGroupSettings([]);
    setDateRangeSettings({});
  };

  const dispatch = useDispatch();

  const startup = useCallback(() => {
    setDateRangeSettings(term);
    const callbackData = {
      id: currentTerm,
      dateCallback: (item) => {},
      earlyCallback: setEarlyYearsSettings,
      gradeCallback: setGradeSettings,
      assessmentCallback: setAssessmentSettings,
      classCallback: setClassSettings,
      ratingsCallback: setRatingsSettings,
      skillGroupCallback: setSkillGroupSettings,
      skillRatingsCallback: setSkillRatingsSettings,
      callback: () => {},
    };
    dispatch(setupTermProfile(callbackData));
  }, [dispatch, currentTerm, term]);

  useEffect(() => {
    if (Object.keys(term).length > 0 && currentTerm) {
      startup();
    }
  }, [term, currentTerm, startup]);

  useEffect(() => {
    const generatePayload = () => {
      const {
        termFormat,
        levels,
        gradeFormats,
        earlyYearsFormats,
        ratingsFormats,
        assessmentFormats,
        skillRatings,
        skillGroups,
      } = prepPayload({
        dateRangeSettings,
        classSettings,
        gradeSettings,
        skillGroupSettings,
        skillRatingsSettings,
        earlyYearsSettings,
        ratingsSettings,
        assessmentSettings,
      });
      setTermPayload(termFormat);
      setClassPayload(levels);
      setGradePayload(gradeFormats);
      setEarlyYearsPayload(earlyYearsFormats);
      setRatingsPayload(ratingsFormats);
      setAssessmentPayload(assessmentFormats);
      setSkillRatingsPayload(skillRatings);
      setSkillGroupPayload(skillGroups);
    };
    generatePayload();
  }, [
    dateRangeSettings,
    classSettings,
    gradeSettings,
    skillGroupSettings,
    skillRatingsSettings,
    earlyYearsSettings,
    ratingsSettings,
    assessmentSettings,
  ]);

  return {
    termPayload,
    classPayload,
    gradePayload,
    earlyYearsPayload,
    ratingsPayload,
    assessmentPayload,
    skillRatingsPayload,
    skillGroupPayload,
    resetImport,
  };
};
