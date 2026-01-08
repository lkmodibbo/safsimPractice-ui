import {
  Box,
  Button,
  Grid,
  Input,
  Notify,
  PageTitle,
  Select,
  Spacer,
  Switch,
  Text,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { Fragment, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createAssessmentStart } from 'redux/assessment/actions';
import { SelectButtonLoading } from 'redux/assessment/selectors';
import styled from 'styled-components';
import { onlyNumbers, roundUp } from 'utils/utils';
import AssessmentTemplate from './modals/assessmentTemplate';

const ModInput = styled(Input)`
  border: none;
  /* border-right: 1px solid ${Theme.PrimaryBorderColor}; */
  height: 52px;

  & .flexi-input-affix-wrapper {
    /* border-radius: none; */
    border: 0;
    height: 100%;

    & input {
      height: 100%;
      width: ${(props) => props.width};
      border-radius: 0px;
      border: none;
      border-right: 1px solid ${Theme.PrimaryBorderColor};
      outline: ${Theme.PrimaryRed};
      ${(props) =>
        props.error &&
        `
        border: 0.5px solid ${Theme.PrimaryRed};
      `}
    }
  }
`;

const ModSelect = styled(Select)`
  &.flexi-select {
    outline: none;
    & .flexi__control {
      border-radius: 0px;
      border: 0px solid transparent;
      outline: none;
    }
  }
`;

const SubBreakdown = styled.ol`
  width: 85%;
  max-width: 700px;
  margin-left: 20px;
  margin-right: auto;
  margin-top: 0px;
  display: flex;
  flex-direction: column;
  padding: 20px 0 5px 32px;
  border-left: 1px solid ${Theme.PrimaryBorderColor};
  /* font-size: 1.125rem; */
  background-color: #fafafa;

  & .timeline-item {
    display: flex;
    gap: 5px;

    & + * {
      margin-top: 24px;
    }

    & .new-comment {
      width: 100%;
    }
    & .timeline-item-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      margin-left: -52px;
      flex-shrink: 0;
      overflow: hidden;
    }
  }
`;

type itemBreakdownTypeI = {
  assessment_breakdown_name: string;
  percentage: number;
  breakdown_order?: number;
};

type itemTypeI = {
  id: number;
  assessment_name?: string;
  assessment_type?: string;
  formula_unit: number;
  percentage: number;
  breakdowns: itemBreakdownTypeI[];
};

const CreateAssessment = (props) => {
  const { form } = props;
  const history = useNavigate();
  const dispatch = useDispatch();
  const isLoading = useSelector(SelectButtonLoading);
  const {
    getFieldProps,
    getFieldError,
    validateFields,
    getFieldValue,
    setFieldsValue,
    resetFields,
  } = form;

  const [collapse, setCollapse] = useState<any>({});
  const [modal, setModal] = useState<boolean>(false);

  const [allowSubBreakdown, setAllowSubBreakdown] = useState<boolean>(false);
  const [totalPercentage, setTotalPercentage] = useState<number>(0);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [assessment_format_name, setFormatName] = useState('');
  const [listOfItems, setItems] = useState<itemTypeI[]>([
    {
      id: 1,
      formula_unit: 0,
      percentage: 0,
      breakdowns: [],
    },
  ]);

  const handleAddClick = () => {
    validateFields((err, values) => {
      if (!err) {
        setItems([
          ...listOfItems,
          {
            id: listOfItems[listOfItems.length - 1].id + 1,
            formula_unit: 0,
            percentage: 0,
            breakdowns: [],
          },
        ]);
      }
    });
  };

  const handleRemoveClick = (index) => {
    const list = [...listOfItems];
    list.splice(index, 1);
    setItems(list);
    setFieldsValue({ [`percentage${index}`]: '' });
  };

  const handleAssessmentName = (e, index, id) => {
    e.stopPropagation();
    const filteredRenderItem = listOfItems.filter((item) => {
      return item.id === id;
    })[0];

    filteredRenderItem.assessment_name = e.target.value;

    listOfItems.splice(index, 1, filteredRenderItem);
    setItems(listOfItems);
  };

  const handleAssessmentPercentage = (e, index, id) => {
    e.stopPropagation();

    const newList = [...listOfItems];

    if (Number(e.target.value) < 1 || Number(e.target.value) > 100) {
      setFieldsValue({ [`percentage${index}`]: '' });
      setError('Assessment Percentage should not be less than 0 or greater than 100%');
      return;
    }

    const filteredRenderItem = newList.filter((item) => {
      return item.id === id;
    })[0];

    filteredRenderItem.percentage = Number(e.target.value);

    newList.splice(index, 1, filteredRenderItem);

    let total = 0;
    newList?.forEach((item) => (total = total + item.percentage));
    setError('');
    setItems(newList);
    setTotalPercentage(total);
  };

  const handleAssessmentType = (value, index, id) => {
    const filteredRenderItem = listOfItems.filter((item) => {
      return item.id === id;
    })[0];

    filteredRenderItem.assessment_type = value;

    listOfItems.splice(index, 1, filteredRenderItem);
    setItems(listOfItems);
  };

  const addSubAssessment = (e, subAssessment, score, index, id) => {
    e.stopPropagation();

    const newList = [...listOfItems];

    const filteredRenderItem = newList.filter((item) => {
      return item.id === id;
    })[0];

    if (!filteredRenderItem.percentage) {
      setError('Please input Assessment Percentage first');
      return;
    }

    let breakdown_order = filteredRenderItem.breakdowns.length;

    const newFormula = filteredRenderItem.formula_unit + Number(score);
    filteredRenderItem.formula_unit = newFormula;

    const data = {
      assessment_breakdown_name: subAssessment,
      percentage: Number(score),
      breakdown_order: ++breakdown_order,
    };

    filteredRenderItem.breakdowns = [...filteredRenderItem?.breakdowns, data];

    newList.splice(index, 1, filteredRenderItem);
    setItems(newList);
    setError('');

    setFieldsValue({ [`sub-assessment${index}`]: '' });
    setFieldsValue({ [`score${index}`]: '' });
  };

  const removeBreakdown = (index, id, idx) => {
    const filteredRenderItem = listOfItems.filter((item) => {
      return item.id === id;
    })[0];

    const score = filteredRenderItem.breakdowns[idx].percentage;

    const newFormula = filteredRenderItem.formula_unit - score;
    filteredRenderItem.formula_unit = newFormula;

    filteredRenderItem.breakdowns?.splice(idx, 1);

    listOfItems.splice(index, 1, filteredRenderItem);

    setItems(listOfItems);
    setFieldsValue({ [`assessment${index}`]: '' });
  };

  const handleSubmit = () => {
    validateFields((err, values) => {
      if (!err) {
        let totalPercentage = 0;
        const assessments_and_breakdowns = listOfItems.map((item, index) => {
          totalPercentage = totalPercentage + item.percentage;
          return {
            assessment: {
              assessment_name: item.assessment_name,
              percentage: item.percentage,
              assessment_order: ++index,
              assessment_type: item.assessment_type,
            },
            breakdowns: item.breakdowns?.length
              ? item.breakdowns
              : [
                  {
                    assessment_breakdown_name: item.assessment_name,
                    percentage: item.percentage,
                  },
                ],
          };
        });
        if (totalPercentage !== 100) {
          Notify('Overall assessment percentage must be 100%', { status: 'error' });
          return;
        } else {
          const data = {
            assessment_format_name,
            assessments_and_breakdowns,
            enable_sub_breakdowns: allowSubBreakdown,
            callback: () => {
              history('/performance-config');
            },
          };
          dispatch(createAssessmentStart(data));
        }
      }
    });
  };

  const handleScore = (e, index) => {
    e.stopPropagation();

    if (e.target.value < 1) {
      setError('Scores cannot be less than 1');
      setFieldsValue({ [`score${index}`]: undefined });
    } else setError('');
  };

  const handleSaveTemplate = (templateData) => {
    setFormatName(templateData.assessment_format_name);
    let total = 0;
    const modifiedData = templateData.assessment.map((data) => {
      const { assessment_order, ...rest } = data;
      total = total + data.percentage;
      return {
        id: assessment_order,
        formula_unit: 0,
        breakdowns: [],
        ...rest,
      };
    });
    setItems(modifiedData);
    setTotalPercentage(total);
  };

  let errors;

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Performance Configuration </Text>
      </PageTitle>

      <Grid default="1fr" gap="30px">
        <Box>
          <BreadCrumbs
            links={[{ path: `/performance-config`, text: 'Performance config' }]}
            last="Create assessment"
          />
        </Box>
        <Box pad="15px 0">
          <Grid default="auto max-content" alignItems="center">
            <Box>
              <Text block size={Theme.H6}>
                {' '}
                Create assessment breakdown{' '}
              </Text>
              <Spacer space="3" />
              <Text size={Theme.Paragraph}> Customize your assessment breakdown format here. </Text>
            </Box>
            <Box>
              <Button
                color={Theme.PrimaryYellow}
                fontColor={Theme.PrimaryFontColor}
                onClick={() => setModal(true)}
              >
                Use template
              </Button>
            </Box>
          </Grid>
        </Box>
        <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }} />
        <Box pad="15px 0">
          <Input
            spaceTop="30px"
            spaceBottom="40px"
            label={<Text>Format Name</Text>}
            desc={<Text size={Theme.Paragraph}>What will be the name this assessment group</Text>}
            placeholder="Enter name"
            width="450px"
            error={(errors = getFieldError('formatName') ? 'Format Name is required' : null)}
            {...getFieldProps('formatName', {
              onChange: (e) => setFormatName(e.target.value),
              initialValue: assessment_format_name || '',
              rules: [{ required: true }],
            })}
          />
          <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }} />
          <Box pad="15px 0">
            <Box margin="30px 0 0">
              <Text block size="14px" style={{ fontWeight: '500' }}>
                {' '}
                Assessment{' '}
              </Text>
              <Spacer space="3" />
              <Text size={Theme.Paragraph}>
                {' '}
                Sub assessment which will be used to grade the assessment{' '}
              </Text>
              <Spacer />

              {/* toggle for teachers creating more breakdowns */}
              <Box
                pad="12px"
                background={Theme.PrimaryFade}
                margin="10px 0 30px 0"
                style={{ borderRadius: Theme.SecondaryRadius }}
              >
                <Switch
                  label={
                    <>
                      <Text block size="14px" style={{ fontWeight: '500' }}>
                        Allow teachers create more breakdowns
                      </Text>
                      <Spacer space={3} />
                      <Text size={Theme.Paragraph}>
                        This settings allows your subject teachers create more subject breakdown for
                        their assessment
                      </Text>
                    </>
                  }
                  elevate="high"
                  size={13}
                  checked={allowSubBreakdown}
                  onChange={() => setAllowSubBreakdown(!allowSubBreakdown)}
                />
              </Box>

              {/* assessment breakdown section */}
              <Box style={{ maxWidth: '980px' }}>
                {listOfItems?.map((item, index) => {
                  const isCollapse = collapse[index] ? true : false;
                  return (
                    <Grid default="auto 60px">
                      <Box
                        background="#FAFAFA"
                        style={{
                          overflow: 'hidden',
                          border: `1px solid ${Theme.PrimaryBorderColor}`,
                          borderRadius: Theme.SecondaryRadius,
                        }}
                        margin="15px 0"
                      >
                        <Box
                          background={Theme.PrimaryWhite}
                          pad="0 20px"
                          height="53px"
                          style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                        >
                          <Grid
                            default="repeat(3, max-content) auto max-content"
                            gap="5px"
                            alignItems="center"
                          >
                            <ModInput
                              width="400px"
                              placeholder="Assessment name"
                              name={`assessment_name${index}`}
                              disabled={listOfItems[listOfItems.length - 1].id !== item.id}
                              error={
                                (errors = getFieldError(`assessment_name${index}`) ? (
                                  <Fragment />
                                ) : null)
                              }
                              {...getFieldProps(`assessment_name${index}`, {
                                initialValue: item.assessment_name || '',
                                onChange: (e) => handleAssessmentName(e, index, item.id),
                                rules: [{ required: true }],
                              })}
                            />
                            <ModInput
                              width="150px"
                              placeholder="Percent score"
                              iconRight="saf-percentage-circle"
                              type="number"
                              name={`percentage${index}`}
                              onKeyUp={(e) => onlyNumbers(e)}
                              disabled={listOfItems[listOfItems.length - 1].id !== item.id}
                              error={
                                (errors = getFieldError(`percentage${index}`) ? <Fragment /> : null)
                              }
                              {...getFieldProps(`percentage${index}`, {
                                initialValue: item.percentage || '',
                                onChange: (e) => handleAssessmentPercentage(e, index, item.id),
                                rules: [{ required: true }],
                              })}
                            />
                            <ModSelect
                              placeholder="Assessment Type"
                              height={52}
                              disable={listOfItems[listOfItems.length - 1].id !== item.id}
                              name={`assessment_type${index}`}
                              options={[
                                { label: 'CA', value: 'CA' },
                                { label: 'EXAM', value: 'EXAM' },
                              ]}
                              error={
                                (errors = getFieldError(`assessment_type${index}`) ? (
                                  <Fragment />
                                ) : null)
                              }
                              {...getFieldProps(`assessment_type${index}`, {
                                onChange: (e) => handleAssessmentType(e.value, index, item.id),
                                disable: listOfItems[listOfItems.length - 1].id !== item.id,
                                initialValue: item.assessment_type
                                  ? {
                                      label: item.assessment_type,
                                      value: item.assessment_type,
                                    }
                                  : null,
                                rules: [{ required: true }],
                              })}
                            />
                            <div />
                            <Button
                              height={32}
                              color={Theme.PrimaryBorderColor}
                              fontColor={Theme.PrimaryFontColor}
                              onClick={() => {
                                const newCollapse = { ...collapse };
                                newCollapse[index] = !isCollapse;

                                setCollapse(newCollapse);
                              }}
                            >
                              {isCollapse ? 'Expand' : 'Collapse'}
                            </Button>
                          </Grid>
                        </Box>
                        {isCollapse ? null : (
                          <SubBreakdown>
                            <li className="timeline-item">
                              <span className="timeline-item-icon">
                                {/* <Box
                                  background={Theme.PrimaryBorderColor}
                                  width="5px"
                                  height="5px"
                                  style={{ borderRadius: '100px' }}
                                /> */}
                              </span>
                              <div className="new-comment">
                                <Text size="10px">
                                  <b>NB:</b> Sub assessments accumulates to form assessment
                                  percentage
                                </Text>
                              </div>
                            </li>
                            {item?.breakdowns?.map((elem, idx) => {
                              return (
                                <li className="timeline-item" key={idx}>
                                  <span className="timeline-item-icon">
                                    <Box
                                      background={Theme.PrimaryBorderColor}
                                      width="5px"
                                      height="5px"
                                      style={{ borderRadius: '100px' }}
                                    />
                                  </span>
                                  <div className="new-comment">
                                    <Grid default="repeat(4, max-content)" alignItems="center">
                                      <Input
                                        width="300px"
                                        type="text"
                                        placeholder="Sub-assessment title"
                                        disabled={true}
                                        value={elem.assessment_breakdown_name}
                                      />
                                      <Input
                                        width="130px"
                                        type="text"
                                        placeholder="max score e.g 20"
                                        disabled={true}
                                        value={elem.percentage}
                                      />
                                      <div className="total-percentage">
                                        <Text block> Weight (%) </Text>
                                        <Text size="14px" style={{ fontWeight: '600' }}>
                                          {roundUp(
                                            (elem.percentage / item.formula_unit) * item.percentage,
                                            1,
                                          )}
                                          %
                                        </Text>
                                      </div>
                                      <Button
                                        pale
                                        color="rgba(0, 0, 0, 0)"
                                        fontColor={Theme.PrimaryRed}
                                        iconLeft={
                                          <span
                                            className="saf-add"
                                            style={{
                                              transform: 'rotate(45deg)',
                                              fontSize: Theme.H6,
                                            }}
                                          />
                                        }
                                        onClick={() => removeBreakdown(index, item.id, idx)}
                                      >
                                        {' '}
                                        Remove{' '}
                                      </Button>
                                    </Grid>
                                  </div>
                                </li>
                              );
                            })}

                            <li className="timeline-item">
                              <span className="timeline-item-icon"></span>
                              <div className="new-comment">
                                <Grid default="repeat(3, max-content)" alignItems="center">
                                  <Input
                                    width="300px"
                                    type="text"
                                    placeholder="Sub-assessment title"
                                    error={
                                      (errors = getFieldError(`sub-assessment${index}`) ? (
                                        <Fragment />
                                      ) : null)
                                    }
                                    {...getFieldProps(`sub-assessment${index}`, {
                                      rules: [{ required: false }],
                                    })}
                                  />
                                  <Input
                                    width="130px"
                                    type="number"
                                    placeholder="Max score e.g 20"
                                    error={
                                      (errors = getFieldError(`score${index}`) ? (
                                        <Fragment />
                                      ) : null)
                                    }
                                    {...getFieldProps(`score${index}`, {
                                      onChange: (e) => handleScore(e, index),
                                      rules: [{ required: false }],
                                    })}
                                  />
                                  <Button
                                    disabled={
                                      !getFieldValue(`sub-assessment${index}`) ||
                                      !getFieldValue(`score${index}`) ||
                                      getFieldValue(`score${index}`) < 1
                                      // || listOfItems[listOfItems.length - 1].id !== item.id
                                    }
                                    onClick={(e) =>
                                      addSubAssessment(
                                        e,
                                        getFieldValue(`sub-assessment${index}`),
                                        getFieldValue(`score${index}`),
                                        index,
                                        item.id,
                                      )
                                    }
                                  >
                                    Add Sub Assessment
                                  </Button>
                                </Grid>
                              </div>
                            </li>
                          </SubBreakdown>
                        )}
                      </Box>
                      {listOfItems[listOfItems.length - 1].id === item.id && item.id !== 1 ? (
                        <Box pad="10px 20px" height="53px">
                          <Button
                            color={Theme.PrimaryRed}
                            height={32}
                            iconLeft={
                              <Text>
                                <span className="saf-trash" />
                              </Text>
                            }
                            onClick={() => handleRemoveClick(index)}
                          >
                            {' '}
                            Delete{' '}
                          </Button>
                        </Box>
                      ) : null}
                    </Grid>
                  );
                })}
                <Spacer space={50} />
                {totalPercentage >= 100 ? null : (
                  <Box pad="25px">
                    <Button color={Theme.PrimaryFontColor} onClick={handleAddClick}>
                      {' '}
                      Add another{' '}
                    </Button>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        </Box>
      </Grid>

      <Box
        pad="30px 0"
        align="right"
        style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
      >
        <Button pale color={Theme.PrimaryFontColor} fontColor={Theme.PrimaryFontColor} spaceRight>
          Cancel
        </Button>
        <Button progress={isLoading} disabled={isLoading} onClick={() => handleSubmit()}>
          Save assessment
        </Button>
      </Box>

      <AssessmentTemplate
        open={modal}
        close={() => setModal(false)}
        submit={(val) => handleSaveTemplate(val)}
      />
    </Box>
  );
};

export default createForm()(CreateAssessment);
