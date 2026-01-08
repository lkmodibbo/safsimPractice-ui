import {
  Box,
  Button,
  Checkbox,
  DropDown,
  Grid,
  Input,
  Select,
  Spacer,
  Switch,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { SectionCard } from 'components/sectionCard';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { onlyNumbers, stringToHslColor } from 'utils/utils';
import usePromotionCriteria from '../modals/hooks/usePromotionCriteria';

const subjectcolumns = [
  {
    title: 'Subjects',
    dataIndex: 'subjects',
    key: 'subjects',
  },
  {
    title: 'Tags',
    dataIndex: 'tags',
    key: 'tags',
  },
  {
    title: 'Order',
    dataIndex: 'order',
    key: 'order',
  },
  {
    title: 'Required for promotion',
    dataIndex: 'required_for_promotion',
    key: 'required_for_promotion',
  },
  {
    title: 'Required for promotion on trial',
    dataIndex: 'required_for_promotion_on_trial',
    key: 'required_for_promotion_on_trial',
  },
  {
    title: '',
    dataIndex: 'subject_config',
    key: 'subject_config',
  },
];

const SubjectTab = ({ classLevelData, currentTerm, form, canEdit }) => {
  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;

  const {
    editPromotionCriteria,
    editLoading,
    promotionCriteria,
    activateSubjects,
    setActivateSubjects,
    activateAverage,
    setActivateAverage,
    activateGrade,
    setActivateGrade,
    activateTrialSubjects,
    setActivateTrialSubjects,
    activateTrialAverage,
    setActivateTrialAverage,
    activateTrialGrade,
    setActivateTrialGrade,
    subjectIds,
    setSubjectIds,
    trialSubjectIds,
    setTrialSubjectIds,
    handleSubjectIds,
    handleTrialSubjectIds,
  } = usePromotionCriteria({ classLevelData, currentTerm });

  const history = useNavigate();

  const handleSubmit = () => {
    let data;
    validateFields((err, values) => {
      if (!err) {
        data = {
          term_id: currentTerm,
          class_level_id: classLevelData?.id,
          promotion_criteria: {
            id: promotionCriteria?.promotion_criteria?.id,
            min_pass_subjects: values?.min_subjects,
            min_average_score: values?.min_average,
            min_subject_grade: values?.subject_grade?.value,
            use_min_pass_subjects: activateSubjects,
            use_min_average_score: activateAverage,
            use_min_subject_grade: activateGrade,
          },
          promotion_on_trial_criteria: {
            id: promotionCriteria?.promotion_on_trial_criteria?.id,
            min_pass_subjects: values?.min_trial_subjects,
            min_average_score: values?.min_trial_average,
            min_subject_grade: values?.trial_subject_grade?.value,
            use_min_pass_subjects: activateTrialSubjects,
            use_min_average_score: activateTrialAverage,
            use_min_subject_grade: activateTrialGrade,
          },
          promotion_subject_ids: subjectIds,
          promotion_on_trial_subject_ids: trialSubjectIds,
        };
        editPromotionCriteria(data);
      } else {
        return;
      }
    });
  };

  const handleMenu = (elem) => {
    return [
      {
        label: 'Subject Configuration',
        iconLeft: 'saf-setting-2',
        onClick: () =>
          history(
            `/class-level/subject-config?level=${classLevelData?.id}&level_name=${classLevelData?.name}&sub_id=${elem?.id}&sub_name=${elem?.subject_name}`,
          ),
        privilege: true,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  return (
    <Fragment>
      <Grid default="1fr 1fr 1fr">
        <SectionCard dashedBorder title="Promotion Requirement" pad="20px">
          <Box margin="20px 0">
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Box display="inline-block" margin="0 20px 0 0" width="250px">
                <Text>Minimum Subjects to pass</Text>
              </Box>
              <Box display="inline-block">
                <Input
                  height="38px"
                  width="168px"
                  type="number"
                  onKeyUp={(e) => onlyNumbers(e)}
                  placeholder="Enter score"
                  {...getFieldProps('min_subjects', {
                    initialValue: promotionCriteria?.promotion_criteria?.min_pass_subjects,
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box margin="0 20px 0 20px">
                <Switch
                  label="Active"
                  onChange={(e) => setActivateSubjects(e.target.checked ? true : false)}
                  block
                  checked={activateSubjects}
                />
              </Box>
            </Box>
          </Box>
          <Box margin="20px 0">
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Box display="inline-block" margin="0 20px 0 0" width="250px">
                <Text>Minimum Average Score</Text>
              </Box>
              <Box display="inline-block">
                <Input
                  height="38px"
                  width="168px"
                  type="number"
                  onKeyUp={(e) => onlyNumbers(e)}
                  placeholder="Enter score"
                  {...getFieldProps('min_average', {
                    initialValue: promotionCriteria?.promotion_criteria?.min_average_score,
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box margin="0 20px 0 20px">
                <Switch
                  label="Active"
                  onChange={(e) => setActivateAverage(e.target.checked ? true : false)}
                  block
                  checked={activateAverage}
                />
              </Box>
            </Box>
          </Box>
          <Box margin="20px 0">
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Box display="inline-block" margin="0 20px 0 0" width="250px">
                <Text>Minimum Subject Grade</Text>
              </Box>
              <Box display="inline-block">
                <Select
                  height={38}
                  width={168}
                  placeholder
                  options={promotionCriteria?.grades?.map((grade) => {
                    return {
                      label: grade.letter_grade,
                      value: grade,
                    };
                  })}
                  {...getFieldProps('subject_grade', {
                    initialValue: {
                      label: promotionCriteria?.promotion_criteria?.min_subject_grade?.letter_grade,
                      value: promotionCriteria?.promotion_criteria?.min_subject_grade,
                    },
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box margin="0 20px 0 20px">
                <Switch
                  label="Active"
                  onChange={(e) => {
                    setActivateGrade(e.target.checked ? true : false);
                  }}
                  block
                  checked={activateGrade}
                />
              </Box>
            </Box>
          </Box>
        </SectionCard>

        <SectionCard dashedBorder title="Promotion on Trial Requirement " pad="20px">
          <Box margin="20px 0">
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Box display="inline-block" margin="0 20px 0 0" width="250px">
                <Text>Minimum Subjects to pass</Text>
              </Box>
              <Box display="inline-block">
                <Input
                  height="38px"
                  width="168px"
                  type="number"
                  onKeyUp={(e) => onlyNumbers(e)}
                  placeholder="Enter score"
                  {...getFieldProps('min_trial_subjects', {
                    initialValue: promotionCriteria?.promotion_on_trial_criteria?.min_pass_subjects,
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box margin="0 20px 0 20px">
                <Switch
                  label="Active"
                  onChange={(e) => setActivateTrialSubjects(e.target.checked ? true : false)}
                  block
                  checked={activateTrialSubjects}
                />
              </Box>
            </Box>
          </Box>
          <Box margin="20px 0">
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Box display="inline-block" margin="0 20px 0 0" width="250px">
                <Text>Minimum Average Score</Text>
              </Box>
              <Box display="inline-block">
                <Input
                  height="38px"
                  width="168px"
                  type="number"
                  onKeyUp={(e) => onlyNumbers(e)}
                  placeholder="Enter score"
                  {...getFieldProps('min_trial_average', {
                    initialValue: promotionCriteria?.promotion_on_trial_criteria?.min_average_score,
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box margin="0 20px 0 20px">
                <Switch
                  label="Active"
                  onChange={(e) => setActivateTrialAverage(e.target.checked ? true : false)}
                  block
                  checked={activateTrialAverage}
                />
              </Box>
            </Box>
          </Box>
          <Box margin="20px 0">
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Box display="inline-block" margin="0 20px 0 0" width="250px">
                <Text>Minimum Subject Grade</Text>
              </Box>
              <Box display="inline-block">
                <Select
                  height={38}
                  width={168}
                  placeholder
                  options={promotionCriteria?.grades?.map((grade) => {
                    return {
                      label: grade.letter_grade,
                      value: grade,
                    };
                  })}
                  {...getFieldProps('trial_subject_grade', {
                    initialValue: {
                      label:
                        promotionCriteria?.promotion_on_trial_criteria?.min_subject_grade
                          ?.letter_grade,
                      value: promotionCriteria?.promotion_on_trial_criteria?.min_subject_grade,
                    },
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box margin="0 20px 0 20px">
                <Switch
                  label="Active"
                  onChange={(e) => setActivateTrialGrade(e.target.checked ? true : false)}
                  block
                  checked={activateTrialGrade}
                />
              </Box>
            </Box>
          </Box>
        </SectionCard>
      </Grid>
      <Spacer space="50px" />
      <Grid default="50% 49%" style={{ alignItems: 'center' }}>
        <Box width="50">
          {' '}
          <Text size="18px"> Subject List </Text>{' '}
        </Box>
        <Box align="right">
          {canEdit ? (
            <Button onClick={() => handleSubmit()} progress={editLoading}>
              Save Changes
            </Button>
          ) : null}
        </Box>
      </Grid>
      <Table striped firstColBorder cellPad="12px 15px">
        <table>
          <thead>
            <tr>
              {subjectcolumns &&
                subjectcolumns.map((elem, index) => {
                  return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                })}
            </tr>
          </thead>
          <tbody>
            {promotionCriteria?.subjects_offered &&
              promotionCriteria?.subjects_offered?.map((elem, index) => {
                return (
                  <tr key={index}>
                    <td key="subjects" data-label="subjects">
                      <Text block bold size="14px">
                        {elem.subject_name}
                      </Text>
                      <Text size="10px">code: {elem.subject_code}</Text>
                    </td>
                    <td key="tag">
                      {' '}
                      {(elem?.tags || '')?.split(',').length > 0
                        ? (elem?.tags || '').split(',').map((item, index) => {
                            return (
                              <Tag
                                solid
                                small
                                color={stringToHslColor(item, 80, 90)}
                                fontColor={stringToHslColor(item, 50, 30)}
                                spaceRight
                                style={{ marginBottom: '10px' }}
                                key={index}
                              >
                                <Text bold uppercase size="9px" style={{ opacity: 0.8 }}>
                                  {item}
                                </Text>
                              </Tag>
                            );
                          })
                        : '--/--'}
                    </td>
                    <td key="order">{elem.subject_order}</td>
                    <td key="compulosry" data-label="compulosry">
                      <Checkbox
                        checked={subjectIds?.find((item) => item === elem.id)}
                        onClick={(e) => handleSubjectIds(e, elem.id)}
                        color={Theme.PrimaryGreen}
                      />
                    </td>
                    <td key="optional" data-label="optional">
                      <Checkbox
                        checked={trialSubjectIds?.find((item) => item === elem.id)}
                        onClick={(e) => handleTrialSubjectIds(e, elem.id)}
                        color={Theme.PrimaryGreen}
                      />
                    </td>
                    <td key="optional" data-label="optional">
                      {canEdit ? (
                        <DropDown
                          label={
                            <Button
                              color={Theme.PrimaryFade}
                              fontColor={Theme.PrimaryGrey}
                              pad="0 10px"
                              icon={<i className="saf-more" />}
                            />
                          }
                          menuAlign="bottom right"
                          menuList={handleMenu(elem)}
                        />
                      ) : null}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </Table>
    </Fragment>
  );
};

export default createForm()(SubjectTab);
