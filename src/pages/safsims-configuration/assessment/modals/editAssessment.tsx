import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import TraitGroup from 'components/traitCollapsible';
import { Theme } from 'config/theme';
import { transparentize } from 'polished';
import { createForm } from 'rc-form';
import React, { Fragment, useState } from 'react';
import styled from 'styled-components';
import { onlyNumbers } from 'utils/utils';
import useEditAssessmentAndBreakdownName from '../hook/useEditAssessmentAndBreakdownName';

export const SpcInput = styled.div`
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

export const HandleBar = () => {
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

const EditAssessment = ({ open, onClose, form, assessment, fetchAssessmentsStart }) => {
  const { getFieldProps } = form;

  const [assessmentIds, setAssessmentIds] = useState<any[]>([]);
  const [breakDownIds, setBreakDownIds] = useState<any[]>([]);
  const [showButton, setShowButton] = useState(false);
  const [showBreakDownButton, setShowBreakDownButton] = useState(false);
  const [assessmentNames, setAssessmentNames] = useState({});
  const [breakdownNames, setBreakdownNames] = useState({});

  const [allowSubBreakdown, setAllowSubBreakdown] = useState(false);

  const handleAssessmentCancel = (id) => {
    const filtered = assessmentIds.filter((item) => item !== id);

    setAssessmentIds(filtered);
  };

  const resetBreakDown = (id) => {
    const filtered = breakDownIds.filter((item) => item !== id);

    setBreakDownIds(filtered);
  };

  const { editBreakdownName, editAssessmentName, refresh } = useEditAssessmentAndBreakdownName();

  const handleUpdatingAssessmentName = (id) => {
    editAssessmentName({
      assessment_id: id,
      new_name: assessmentNames[id],
    });
  };

  const handleUpdatingAssessmentBreakdownName = (id) => {
    editBreakdownName({
      assessment_breakdown_id: id,
      new_name: breakdownNames[id],
    });
  };

  const handleClose = () => {
    if (refresh) fetchAssessmentsStart();

    onClose();
  };

  let errors;
  return (
    <Modal open={open} onClose={onClose} center={false}>
      <ModalBody width="60vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="60px 60px 15px">
          <Text bold size="14px">
            Edit Assessment Format
          </Text>
        </Box>

        <Box pad="15px 60px 60px">
          <Box>
            <PrimaryInput
              label="Format Name"
              desc="The name this assessment group will carry"
              width="440px"
              spaceTop="70px"
              disabled
              value={assessment?.assessment_format?.assessment_format_name}
            />
          </Box>

          <Box margin="30px 0 10px 0">
            <Text block bold size="14px">
              {' '}
              Assessment{' '}
            </Text>
            <Text size="10px"> Sub assessment which will be used to grade the assessment </Text>
            <Fragment>
              {assessment?.assessments_and_breakdowns
                .sort((a, b) => a?.assessment?.assessment_order - b?.assessment?.assessment_order)
                .map((item, index) => (
                  <Box margin="34px 0 13px 0">
                    <TraitGroup
                      open={true}
                      title={
                        <React.Fragment>
                          <Box display="flex">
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
                              onClick={() => {
                                setAssessmentIds([...assessmentIds, item?.assessment?.id]);
                                setShowButton(true);
                              }}
                              {...getFieldProps(`assessment_name${index}`, {
                                initialValue: item?.assessment?.assessment_name,
                                onChange: (e) => {
                                  const value = e.target.value;
                                  assessmentNames[item?.assessment?.id] = value;
                                  setAssessmentNames(assessmentNames);
                                },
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
                                    style={{ textTransform: 'capitalize', fontWeight: '300' }}
                                  >
                                    Assessment Percent
                                  </Text>
                                }
                                onKeyUp={(e) => onlyNumbers(e)}
                                disabled
                                height="32px"
                                width="100px"
                                value={item?.assessment?.percentage}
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
                              disable
                              {...getFieldProps(`assessment_type${index}`, {
                                disable: true,
                                initialValue: {
                                  label: item?.assessment?.assessment_type,
                                  value: item?.assessment?.assessment_type,
                                },
                                rules: [{ required: true }],
                              })}
                            />
                          </Box>
                          {showButton && assessmentIds.includes(item?.assessment?.id) && (
                            <Box style={{ margin: '10px 0' }}>
                              <Button
                                color={Theme.PrimaryGreen}
                                onClick={() => handleUpdatingAssessmentName(item?.assessment?.id)}
                                disabled={!assessmentNames[item?.assessment?.id]}
                              >
                                Save
                              </Button>
                              <Button
                                pale
                                width={100}
                                color="rgba(0,0,0,0)"
                                fontColor={Theme.PrimaryRed}
                                onClick={() => handleAssessmentCancel(item?.assessment?.id)}
                              >
                                Cancel
                              </Button>
                            </Box>
                          )}
                        </React.Fragment>
                      }
                    >
                      <Box>
                        <Text size="10px">
                          <b>NB:</b> Sub assessments accumulates to form assessment percentage
                        </Text>
                        {item?.breakdowns
                          ?.sort((a, b) => {
                            if ((a?.assessment_order || 1) > (b?.assessment_order || 1)) return 1;
                            if ((a?.assessment_order || 1) < (b?.assessment_order || 1)) return -1;
                            return 0;
                          })
                          .map((elem, idx) => {
                            return (
                              <Box margin="20px 0">
                                <Grid
                                  default="max-content max-content max-content"
                                  alignItems="center"
                                >
                                  <Box margin="0 25px 0 0">
                                    <HandleBar />
                                  </Box>
                                  <Box margin="0 10px">
                                    <PrimaryInput
                                      placeholder="Type in sub-assessment"
                                      height="32px"
                                      width="300px"
                                      spaceRight
                                      value={elem.assessment_breakdown_name}
                                      onClick={() => {
                                        setBreakDownIds([...breakDownIds, elem.id]);
                                        setShowBreakDownButton(true);
                                      }}
                                      {...getFieldProps(`breakdown_name${index}${idx}`, {
                                        initialValue: elem.assessment_breakdown_name,
                                        onChange: (e) => {
                                          const value = e.target.value;
                                          breakdownNames[elem.id] = value;
                                          setBreakdownNames(breakdownNames);
                                        },
                                      })}
                                    />
                                    <PrimaryInput
                                      placeholder="Score"
                                      height="32px"
                                      type="number"
                                      width="100px"
                                      spaceRight
                                      disabled
                                      value={elem.percentage}
                                    />
                                  </Box>
                                  <Box>
                                    {showBreakDownButton && breakDownIds.includes(elem.id) ? (
                                      <>
                                        <Button
                                          color={Theme.PrimaryGreen}
                                          // progress={loading}
                                          onClick={() =>
                                            handleUpdatingAssessmentBreakdownName(elem.id)
                                          }
                                          disabled={!breakdownNames[elem.id]}
                                        >
                                          Save
                                        </Button>
                                        <Button
                                          pale
                                          color="rgba(0,0,0,0)"
                                          fontColor={Theme.PrimaryRed}
                                          onClick={() => resetBreakDown(elem.id)}
                                        >
                                          Cancel
                                        </Button>
                                      </>
                                    ) : null}
                                  </Box>
                                </Grid>
                              </Box>
                            );
                          })}
                      </Box>
                    </TraitGroup>
                  </Box>
                ))}
            </Fragment>
          </Box>

          {/* <Box margin="30px 0 10px 0">
            <Text block bold size="14px">
              Teacher Sub-Assessment
            </Text>
            <Text size={Theme.Paragraph}>
              {' '}
              Sub assessment which will be used to grade the assessment{' '}
            </Text>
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
          </Box> */}
        </Box>

        <ModalFooter>
          <Box align="right" pad="30px">
            <Fragment>
              <Button
                pale
                color="rgba(0,0,0,0)"
                fontColor={Theme.PrimaryGrey}
                onClick={handleClose}
                spaceRight
              >
                Cancel
              </Button>
            </Fragment>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(EditAssessment);
