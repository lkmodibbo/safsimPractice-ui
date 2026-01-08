import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  MultiTooltip,
  MultiTooltiptext,
  Notify,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import NotSupported from 'assets/not-supported-mobile.svg';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import TraitGroup from 'components/traitCollapsible';
import { Theme } from 'config/theme';
import { transparentize } from 'polished';
import { createForm } from 'rc-form';
import React, { Fragment, useState } from 'react';
import Media from 'react-media';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { onlyNumbers, roundUp } from 'utils/utils';
import AssessmentTemplate from './assessmentTemplate';

const SpcInput = styled.div`
  display: flex;
  margin-right: 10px;
  margin-top: 20px;
  ${Input} {
    border-radius: '3px 0 0 3px';

    &:focus ~ .symbol {
      background-color: ${Theme.PrimaryColor};
      color: #fff;
    }
  }
  & .symbol {
    background-color: ${Theme.PrimaryBorderColor};
    color: ${Theme.PrimaryFontColor};
    width: 30px;
    border-radius: 0 3px 3px 0;
    margin-left: -2px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &:focus {
  }
`;
const HandleBarWrapper = styled.span`
  width: 20px;
  position: relative;
  & span {
    display: block;
    position: absolute;
    height: 2px;
    background-color: ${transparentize(0.5, Theme.PrimaryGrey)};

    &:nth-child(1) {
      width: 14px;
      float: right;
      margin-left: 6px;
    }
    &:nth-child(2) {
      width: 20px;
      float: right;
      margin-top: 5px;
    }
    &:nth-child(3) {
      width: 10px;
      float: right;
      margin-top: 10px;
    }
  }
`;

const HandleBar = () => {
  return (
    <HandleBarWrapper>
      <span />
      <span />
      <span />
    </HandleBarWrapper>
  );
};

const CloseBtn = styled.div`
  padding: 5px 4px;
  color: #fff;
  cursor: pointer;
  background-color: ${Theme.PrimaryRed};
  border-radius: 50px;
`;

const SpcInputGreen = styled.div`
  display: flex;
  ${Input} {
    border-radius: '3px 0 0 3px';
  }
  & .symbol {
    background-color: ${Theme.PrimaryGreen};
    padding: auto 10px;
    color: #fff;
    width: 40px;
    border-radius: 0 3px 3px 0;
    margin-left: -2px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

const CreateAssessment = ({ open, onClose, form, buttonLoading, createAssessment }) => {
  const {
    getFieldProps,
    getFieldError,
    validateFields,
    getFieldValue,
    setFieldsValue,
    resetFields,
  } = form;

  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [assessment_format_name, setFormatName] = useState('');
  const [listOfItems, setItems] = useState([
    {
      id: 1,
      formula_unit: 0,
      breakdowns: [],
    },
  ]);
  const [modal, setModal] = useState(false);

  const totalPercentage = listOfItems.reduce((a, b) => ({
    percentage: a.percentage + b.percentage,
  }));

  const handleAddClick = () => {
    validateFields((err, values) => {
      if (!err) {
        setItems([
          ...listOfItems,
          {
            id: listOfItems[listOfItems.length - 1].id + 1,
            formula_unit: 0,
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

    if (Number(e.target.value) < 1 || Number(e.target.value) > 100) {
      setFieldsValue({ [`percentage${index}`]: '' });
      setError('Assessment Percentage should not be less than 0 or greater than 100%');
      return;
    }

    const filteredRenderItem = listOfItems.filter((item) => {
      return item.id === id;
    })[0];

    filteredRenderItem.percentage = Number(e.target.value);

    listOfItems.splice(index, 1, filteredRenderItem);
    setError('');
    setItems(listOfItems);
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

    const filteredRenderItem = listOfItems.filter((item) => {
      return item.id === id;
    })[0];

    if (!filteredRenderItem.percentage) {
      setError('Please input Assessment Percentage first');
      return;
    }

    let breakdown_order = filteredRenderItem.breakdowns.length;

    let newFormula = filteredRenderItem.formula_unit + Number(score);
    filteredRenderItem.formula_unit = newFormula;

    const data = {
      assessment_breakdown_name: subAssessment,
      percentage: Number(score),
      breakdown_order: ++breakdown_order,
    };

    filteredRenderItem.breakdowns = [...filteredRenderItem?.breakdowns, data];

    listOfItems.splice(index, 1, filteredRenderItem);
    setItems(listOfItems);
    setError('');

    setFieldsValue({ [`sub-assessment${index}`]: '' });
    setFieldsValue({ [`score${index}`]: '' });
  };

  const removeBreakdown = (index, id, idx) => {
    const filteredRenderItem = listOfItems.filter((item) => {
      return item.id === id;
    })[0];

    const score = filteredRenderItem.breakdowns[idx].percentage;

    let newFormula = filteredRenderItem.formula_unit - score;
    filteredRenderItem.formula_unit = newFormula;

    filteredRenderItem.breakdowns?.splice(idx, 1);

    listOfItems.splice(index, 1, filteredRenderItem);

    setItems(listOfItems);
    setFieldsValue({ [`assessment${index}`]: '' });
  };

  const handlePreview = () => {
    validateFields((err, values) => {
      if (!err) {
        if (totalPercentage.percentage !== 100) {
          Notify('Overall assessment percentage must be 100%', { status: 'error' });
          return;
        } else {
          setPreview(!preview);
          setError('');
        }
      }
    });
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const handleSubmit = () => {
    const assessments_and_breakdowns = listOfItems.map((item, index) => {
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

    const data = {
      assessment_format_name,
      assessments_and_breakdowns,
      callback: () => CheckIfFromOnboarding('ASSESSMENT'),
    };

    createAssessment(data);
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
    const modifiedData = templateData.assessment.map((data) => {
      const { assessment_order, ...rest } = data;
      return {
        id: assessment_order,
        formula_unit: 0,
        breakdowns: [],
        ...rest,
      };
    });
    setItems(modifiedData);
  };

  const width = useBreakpointValue({ base: '90%', md: '60vw' });
  const titlePadding = useBreakpointValue({ base: '20px', md: '60px 60px 15px' });
  const previewPadding = useBreakpointValue({ base: '20px', md: '60px' });
  const bodyPadding = useBreakpointValue({ base: '20px', md: '15px 60px 60px' });
  const inputWidth = useBreakpointValue({ base: '100%', md: '440px' });

  let errors;
  return (
    <Modal open={open} onClose={onClose} center={false}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad={titlePadding}>
          <Text bold size="14px">
            Add Assessment Format
          </Text>
        </Box>
        <Media query="(max-width: 480px)">
          {(matches) => {
            return matches ? (
              <Box align="center" pad="80px 20px">
                <img src={NotSupported} height={110} />
                <Box margin="20px 0">
                  <Text block size={Theme.H6} style={{ fontWeight: '600', padding: '10px 0' }}>
                    {' '}
                    Not supported{' '}
                  </Text>
                  <Text>
                    {' '}
                    Please switch to a tablet or desktop for best experience, this is not supported
                    on mobile{' '}
                  </Text>
                </Box>
              </Box>
            ) : (
              <>
                {preview ? (
                  <Box pad={previewPadding}>
                    <Box>
                      <Text uppercase block>
                        Format name
                      </Text>
                      <Text size="10px"> The name of this assessment group. </Text>
                      <Text
                        bold
                        block
                        size="16px"
                        color={Theme.PrimaryColor}
                        style={{ marginTop: '10px' }}
                      >
                        {assessment_format_name}{' '}
                      </Text>
                    </Box>

                    <Box margin="50px 0 20px 0">
                      <Text block bold size="14px">
                        {' '}
                        Assessment{' '}
                      </Text>
                      <Text size="10px">
                        {' '}
                        Sub assessment which will be used to grade the assessment{' '}
                      </Text>

                      <Box margin="34px 0 13px 0">
                        <Table cellPad="20px">
                          <table>
                            <thead style={{ border: 'none' }}>
                              <tr>
                                <th>S/N</th>
                                <th>Assessment</th>
                                <th></th>
                                <th>Percentage</th>
                                <th>Type</th>
                              </tr>
                            </thead>
                            <tbody>
                              {listOfItems.map((item, index) => {
                                return (
                                  <Fragment key={index}>
                                    <tr style={{ background: Theme.PrimaryFade, border: 'none' }}>
                                      <td>
                                        <Text color={Theme.PrimaryColor}>{++index}</Text>
                                      </td>
                                      <td>
                                        <Text color={Theme.PrimaryColor}>
                                          {item.assessment_name}
                                        </Text>
                                      </td>
                                      <td></td>
                                      <td>
                                        <Text color={Theme.PrimaryColor}> {item.percentage}% </Text>
                                      </td>
                                      <td>
                                        <Text color={Theme.PrimaryColor}>
                                          {' '}
                                          {item.assessment_type}
                                        </Text>
                                      </td>
                                    </tr>
                                    {item.breakdowns?.map((breakdown, idx) => {
                                      return (
                                        <Fragment key={idx}>
                                          <tr>
                                            <td></td>
                                            <td>{breakdown.assessment_breakdown_name}</td>
                                            <td>{breakdown.percentage}</td>
                                            <td>
                                              {Math.trunc(
                                                (breakdown.percentage / item.formula_unit) *
                                                  item.percentage,
                                              )}
                                              %
                                            </td>
                                            <td></td>
                                          </tr>
                                        </Fragment>
                                      );
                                    })}
                                  </Fragment>
                                );
                              })}
                            </tbody>
                          </table>
                        </Table>
                      </Box>
                    </Box>
                  </Box>
                ) : (
                  <Box pad={bodyPadding}>
                    <MultiTooltip>
                      <Button
                        color={Theme.PrimaryYellow}
                        fontColor={Theme.PrimaryFontColor}
                        height={35}
                        onClick={() => setModal(true)}
                      >
                        Use Template
                      </Button>
                      <MultiTooltiptext rightEnd>
                        <Text>Select from our already define templates to make things faster</Text>
                      </MultiTooltiptext>
                    </MultiTooltip>

                    <Box>
                      <PrimaryInput
                        label="Format Name"
                        desc="The name this assessment group will carry"
                        width={inputWidth}
                        required
                        spaceTop="70px"
                        error={
                          (errors = getFieldError('formatName') ? 'Format Name is required' : null)
                        }
                        {...getFieldProps('formatName', {
                          onChange: (e) => setFormatName(e.target.value),
                          initialValue: assessment_format_name || '',
                          rules: [{ required: true }],
                        })}
                      />
                    </Box>

                    <Box margin="50px 0 20px 0">
                      <Text block bold size="14px">
                        {' '}
                        Assessment{' '}
                      </Text>
                      <Text size="10px">
                        {' '}
                        Sub assessment which will be used to grade the assessment{' '}
                      </Text>
                      <Fragment>
                        {listOfItems.map((item, index) => (
                          <Box margin="34px 0 13px 0">
                            <TraitGroup
                              open={true}
                              title={
                                <React.Fragment>
                                  <Grid default="max-content max-content max-content" sm="1fr">
                                    <PrimaryInput
                                      spaceRight
                                      spaceTop
                                      label={
                                        <Text
                                          size="10px"
                                          style={{ textTransform: 'capitalize', fontWeight: '300' }}
                                        >
                                          Assessment Name
                                        </Text>
                                      }
                                      height="32px"
                                      width="400px"
                                      required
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
                                    <SpcInput>
                                      <PrimaryInput
                                        type="number"
                                        required
                                        label={
                                          <Text
                                            size="10px"
                                            style={{
                                              textTransform: 'capitalize',
                                              fontWeight: '300',
                                            }}
                                          >
                                            Assessment Percent
                                          </Text>
                                        }
                                        onKeyUp={(e) => onlyNumbers(e)}
                                        // borderColor={Theme.PrimaryColor}
                                        disabled={
                                          listOfItems[listOfItems.length - 1].id !== item.id
                                        }
                                        height="32px"
                                        width="100px"
                                        name={`percentage${index}`}
                                        error={
                                          (errors = getFieldError(`percentage${index}`) ? (
                                            <Fragment />
                                          ) : null)
                                        }
                                        {...getFieldProps(`percentage${index}`, {
                                          initialValue: item.percentage || '',
                                          onChange: (e) =>
                                            handleAssessmentPercentage(e, index, item.id),
                                          rules: [{ required: true }],
                                        })}
                                      />
                                      <div className="symbol">
                                        <Text>%</Text>
                                      </div>
                                    </SpcInput>
                                    <Select
                                      spaceRight
                                      spaceTop
                                      required
                                      label={
                                        <Text
                                          size="10px"
                                          style={{ textTransform: 'capitalize', fontWeight: '300' }}
                                        >
                                          Assessment Type
                                        </Text>
                                      }
                                      block
                                      height={32}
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
                                        onChange: (e) =>
                                          handleAssessmentType(e.value, index, item.id),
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
                                  </Grid>
                                </React.Fragment>
                              }
                              remove={
                                listOfItems[listOfItems.length - 1].id === item.id &&
                                item.id !== 1 ? (
                                  <CloseBtn onClick={() => handleRemoveClick(index)}>
                                    {' '}
                                    <i className="saf-trash" style={{ fontSize: '18px' }} />{' '}
                                  </CloseBtn>
                                ) : null
                              }
                            >
                              <Box>
                                <Text size="10px">
                                  <b>NB:</b> Sub assessments accumulates to form assessment
                                  percentage
                                </Text>
                                {item.breakdowns?.map((elem, idx) => {
                                  return (
                                    <Box margin="20px 0">
                                      <Grid
                                        default="max-content minmax(auto, 200px) max-content"
                                        alignItems="center"
                                      >
                                        <Box margin="10px 25px 0 0">
                                          <HandleBar />
                                        </Box>
                                        <Box margin="0 10px">
                                          <Text size="12px" style={{ marginTop: '10px' }}>
                                            {elem.assessment_breakdown_name}
                                          </Text>
                                        </Box>
                                        <Box margin="0 10px">
                                          <SpcInputGreen>
                                            <PrimaryInput
                                              disabled
                                              value={elem.percentage}
                                              type="number"
                                              onKeyUp={(e) => onlyNumbers(e)}
                                              height="32px"
                                              width="100px"
                                            />
                                            <div className="symbol">
                                              <Text>
                                                {roundUp(
                                                  (elem.percentage / item.formula_unit) *
                                                    item.percentage,
                                                  1,
                                                )}
                                                %
                                              </Text>
                                            </div>
                                            <Button
                                              color="rgba(0,0,0,0)"
                                              height={32}
                                              pale
                                              disabled={
                                                listOfItems[listOfItems.length - 1].id !== item.id
                                              }
                                              style={{ border: 'none' }}
                                              onClick={() => removeBreakdown(index, item.id, idx)}
                                              fontColor={Theme.PrimaryRed}
                                            >
                                              Remove
                                            </Button>
                                          </SpcInputGreen>
                                        </Box>
                                      </Grid>
                                    </Box>
                                  );
                                })}
                                <Box margin="20px 0">
                                  <PrimaryInput
                                    placeholder="Type in sub-assessment"
                                    height="32px"
                                    width="300px"
                                    // disabled={listOfItems[listOfItems.length - 1].id !== item.id}
                                    spaceRight
                                    error={
                                      (errors = getFieldError(`sub-assessment${index}`) ? (
                                        <Fragment />
                                      ) : null)
                                    }
                                    {...getFieldProps(`sub-assessment${index}`, {
                                      rules: [{ required: false }],
                                    })}
                                  />
                                  <PrimaryInput
                                    placeholder="Score"
                                    height="32px"
                                    type="number"
                                    width="100px"
                                    spaceRight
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
                                    height={32}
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
                                    <Text size="10px">Add sub assessment</Text>
                                  </Button>
                                </Box>
                              </Box>
                            </TraitGroup>
                          </Box>
                        ))}
                      </Fragment>
                      {totalPercentage.percentage >= 100 ? null : (
                        <Button
                          color={Theme.PrimaryFontColor}
                          fontColor="#fff"
                          height={35}
                          onClick={handleAddClick}
                        >
                          Add Another
                        </Button>
                      )}
                    </Box>
                  </Box>
                )}
              </>
            );
          }}
        </Media>

        <ModalFooter>
          <Box align="right" pad="30px">
            {preview ? (
              <Fragment>
                <Button
                  pale
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  onClick={onClose}
                  spaceRight
                >
                  Cancel
                </Button>
                <Button pale onClick={() => setPreview(!preview)} spaceRight>
                  Previous
                </Button>
                <Button progress={buttonLoading} onClick={handleSubmit}>
                  Save
                </Button>
              </Fragment>
            ) : (
              <Fragment>
                <Button
                  pale
                  color="rgba(0,0,0,0)"
                  fontColor={Theme.PrimaryGrey}
                  onClick={onClose}
                  spaceRight
                >
                  Cancel
                </Button>
                <Button pale onClick={() => handlePreview()}>
                  Preview
                </Button>
              </Fragment>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
      <Box
        display={modal ? 'block' : 'none'}
        style={{
          zIndex: 10010,
        }}
      >
        <AssessmentTemplate
          open={modal}
          close={() => setModal(false)}
          submit={(val) => handleSaveTemplate(val)}
        />
      </Box>
    </Modal>
  );
};

export default createForm()(CreateAssessment);
