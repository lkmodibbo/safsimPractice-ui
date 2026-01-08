import { Box, Button, Grid, Input, Loader, Notify, Spacer, Tabs, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { useCallback, useEffect, useState } from 'react';
import { roundUp } from 'utils/utils';
import {
  useAssessmentBreakdownGet,
  useSubBreakdowPut,
  useSubBreakdownDelete,
} from './hooks/useAssessmentBreakdown';
import RemoveAssessmentScoreModal from './modals/removeAssessmentScoreModal';
import { SubBreakdown } from './style';

type deleteDataType = {
  subBreakdownId: string;
  breakdownId: string;
  assessmentIndex: number;
  breakdownIndex: number;
  subBreakdownIndex: number;
};

const BreakdownCard = ({
  breakdown,
  updateSubAssessment,
  assessmentIndex,
  breakdownIndex,
  addSubAssessment,
  deleteSubAssessment,
  disabled,
  loadingDelete,
}) => {
  const { assessment_breakdown_name, sub_assessment_breakdown_dtos, percentage } = breakdown;
  const breakdownId = breakdown?.id;

  let subTotal = 0;
  sub_assessment_breakdown_dtos?.forEach((item) => (subTotal = subTotal + (item?.max_score || 0)));

  const [collapse, setCollapse] = useState(false);
  const [name, setName] = useState('');
  const [maxScore, setMaxScore] = useState<number | undefined>();
  const [warningModal, setModal] = useState<boolean>(false);
  const [deleteData, setDeleteData] = useState<deleteDataType | null>(null);

  const onAdd = () => {
    if (name?.trim()) {
      if (maxScore && maxScore > 0) {
        addSubAssessment(name?.trim(), maxScore, assessmentIndex, breakdownIndex);
        setName('');
        setMaxScore(0);
      } else {
        Notify('Max score must be greater than 0', { status: 'info' });
      }
    } else {
      Notify('Please use a valid name for the sub-assessment', { status: 'info' });
    }
  };

  const onEnterKey = (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      onAdd();
    }
  };

  return (
    <Box
      background="#FAFAFA"
      margin="15px 0"
      style={{
        overflow: 'hidden',
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: Theme.SecondaryRadius,
        maxWidth: '800px',
      }}
    >
      <Box
        background={Theme.PrimaryWhite}
        pad="10px 20px"
        height="53px"
        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
      >
        <Grid default="max-content max-content auto max-content" gap="10px" alignItems="center">
          <Box>
            <Text size="14px">{assessment_breakdown_name}</Text>
          </Box>
          <Box pad="0 0 0 10px" style={{ borderLeft: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Text size="14px">
              Max Score: <b>{percentage}</b>
            </Text>
          </Box>
          <div />
          {disabled ? null : (
            <Button
              height={32}
              color={Theme.PrimaryBorderColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={() => setCollapse(!collapse)}
            >
              {collapse ? 'Expand' : 'Collapse'}
            </Button>
          )}
        </Grid>
      </Box>

      {collapse || disabled ? null : (
        <SubBreakdown>
          {sub_assessment_breakdown_dtos
            .sort((a, b) => {
              if ((a?.order || 1) > (b?.order || 1)) return 1;
              if ((a?.order || 1) < (b?.order || 1)) return -1;
              return 0;
            })
            ?.map((subBreakdown, subBreakdownIndex) => {
              const subBreakdownId = subBreakdown?.id;
              return (
                <li className="timeline-item" key={subBreakdownIndex}>
                  <span className="timeline-item-icon">
                    <Box
                      background={Theme.PrimaryBorderColor}
                      width="5px"
                      height="5px"
                      style={{ borderRadius: '100px' }}
                    />
                  </span>
                  <div className="new-comment">
                    <Grid default="repeat(4, max-content)">
                      <Input
                        width="300px"
                        type="text"
                        placeholder="Sub-assessment title"
                        value={subBreakdown?.name}
                        onChange={(e) =>
                          updateSubAssessment(
                            e,
                            assessmentIndex,
                            breakdownIndex,
                            subBreakdownIndex,
                            'name',
                          )
                        }
                      />
                      <Input
                        width="130px"
                        type="number"
                        placeholder="Max score e.g 20"
                        value={subBreakdown?.max_score}
                        onChange={(e) =>
                          updateSubAssessment(
                            e,
                            assessmentIndex,
                            breakdownIndex,
                            subBreakdownIndex,
                            'max_score',
                          )
                        }
                      />
                      <div className="total-percentage">
                        <Text block> Weight (%) </Text>
                        <Text size="14px" style={{ fontWeight: '600' }}>
                          {roundUp((subBreakdown?.max_score / subTotal) * 100, 1)}%
                        </Text>
                      </div>
                      <Button
                        pale
                        color="rgba(0, 0, 0, 0)"
                        fontColor={Theme.PrimaryRed}
                        iconLeft={
                          <span
                            className="saf-add"
                            style={{ transform: 'rotate(45deg)', fontSize: Theme.H6 }}
                          />
                        }
                        onClick={() => {
                          if (subBreakdownId) {
                            setDeleteData({
                              subBreakdownId,
                              breakdownId,
                              assessmentIndex,
                              breakdownIndex,
                              subBreakdownIndex,
                            });
                            setModal(true);
                          } else {
                            deleteSubAssessment(
                              subBreakdownId,
                              breakdownId,
                              assessmentIndex,
                              breakdownIndex,
                              subBreakdownIndex,
                            );
                          }
                        }}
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
            <span className="timeline-item-icon">
              <Box
                background={Theme.PrimaryBorderColor}
                width="5px"
                height="5px"
                style={{ borderRadius: '100px' }}
              />
            </span>
            <div className="new-comment">
              <Grid default="repeat(3, max-content)">
                <Input
                  width="300px"
                  type="text"
                  placeholder="Sub-assessment title"
                  value={name}
                  onChange={(e) => setName(e?.target?.value)}
                />
                <Input
                  width="130px"
                  type="number"
                  placeholder="score e.g 20"
                  value={maxScore}
                  onChange={(e) => setMaxScore(e?.target?.value)}
                  onKeyPress={onEnterKey}
                />
                <Button onClick={onAdd}>Add assessment</Button>
              </Grid>
            </div>
          </li>
        </SubBreakdown>
      )}
      <RemoveAssessmentScoreModal
        open={warningModal}
        close={() => setModal(false)}
        loading={loadingDelete}
        deleteSubAssessment={() => {
          deleteSubAssessment(
            deleteData?.subBreakdownId,
            deleteData?.breakdownId,
            deleteData?.assessmentIndex,
            deleteData?.breakdownIndex,
            deleteData?.subBreakdownIndex,
            () => {
              setModal(false);
            },
          );
        }}
      />
    </Box>
  );
};

export const AssessmentBreakdown = ({ subject }) => {
  const { currentTerm } = useCurrentTermGet();
  const [originObj, setOriginObj] = useState('');
  const [breakdownObj, setBreakdownObj] = useState<any>({});

  const { loadingAssessmentBreakdown, fetchAssessmentBreakdown } = useAssessmentBreakdownGet();
  const { deleteSubBreakdown, loadingDelete } = useSubBreakdownDelete();
  const { loadingSave, saveSubBreakdown } = useSubBreakdowPut();

  const fetchBreakDown = useCallback(
    async (data) => {
      const { response } = await fetchAssessmentBreakdown(data);
      const sortedResponse = { ...response };
      sortedResponse['assessments_and_breakdowns'] = (
        response?.assessments_and_breakdowns || []
      )?.sort((a, b) => {
        if ((a?.assessment?.assessment_order || 1) > (b?.assessment?.assessment_order || 1))
          return 1;
        if ((a?.assessment?.assessment_order || 1) < (b?.assessment?.assessment_order || 1))
          return -1;
        return 0;
      });
      setBreakdownObj(sortedResponse);
      setOriginObj(JSON.stringify(sortedResponse));
    },

    [fetchAssessmentBreakdown],
  );

  useEffect(() => {
    const payload = {
      classLevelId: subject?.extra?.classLevelId,
      armId: subject?.extra?.armId,
      subjectId: subject?.value,
      termId: currentTerm?.term_id,
    };
    if (payload?.termId) fetchBreakDown(payload);
  }, [currentTerm, currentTerm?.term_id, fetchBreakDown, subject]);

  const updateSubAssessment = (e, assessmentIndex, breakdownIndex, subBreakdownIndex, target) => {
    e.stopPropagation();
    let value = e?.target?.value;
    let isValid = target === 'max_score' ? false : true;
    const newObj = { ...breakdownObj };

    if (target === 'max_score') {
      value = Number(value);
      if (value > 0) {
        isValid = true;
      }
    }

    if (isValid) {
      newObj.assessments_and_breakdowns[assessmentIndex].breakdowns[
        breakdownIndex
      ].sub_assessment_breakdown_dtos[subBreakdownIndex][target] = value;
      setBreakdownObj(newObj);
    } else {
      Notify('Max score must be greater than 0', { status: 'info' });
    }
  };

  const addSubAssessment = (name, maxScore, assessmentIndex, breakdownIndex) => {
    const newObj = { ...breakdownObj };

    let highestOrder = 0;

    newObj.assessments_and_breakdowns[assessmentIndex].breakdowns[
      breakdownIndex
    ].sub_assessment_breakdown_dtos.forEach((subBreakdown) => {
      if (subBreakdown?.order > highestOrder) {
        highestOrder = subBreakdown?.order;
      }
    });

    const payload = {
      name: name,
      max_score: Number(maxScore),
      order: highestOrder + 1,
    };

    newObj.assessments_and_breakdowns[assessmentIndex].breakdowns[
      breakdownIndex
    ].sub_assessment_breakdown_dtos.push(payload);

    setBreakdownObj(newObj);
  };

  const deleteSubAssessment = async (
    subBreakdownId: string | undefined,
    breakdownId: string,
    assessmentIndex: number,
    breakdownIndex: number,
    subBreakdownIndex: number,
    callback?: () => void,
  ) => {
    const newObj = { ...breakdownObj };
    if (subBreakdownId) {
      const payload = {
        subAssessmentBreakdownId: subBreakdownId,
        assessmentBreakdownId: breakdownId,
      };
      const { success } = await deleteSubBreakdown(payload);
      if (success) {
        newObj?.assessments_and_breakdowns[assessmentIndex]?.breakdowns[
          breakdownIndex
        ]?.sub_assessment_breakdown_dtos?.splice(subBreakdownIndex, 1);
        setBreakdownObj(newObj);
        callback?.();
      }
    } else {
      newObj?.assessments_and_breakdowns[assessmentIndex]?.breakdowns[
        breakdownIndex
      ]?.sub_assessment_breakdown_dtos?.splice(subBreakdownIndex, 1);
      setBreakdownObj(newObj);
    }
  };

  const onSubmit = async () => {
    const subAssessmentBreakdownList: any[] = [];
    breakdownObj?.assessments_and_breakdowns?.forEach((assessment) => {
      assessment?.breakdowns?.forEach((breakdown) => {
        const breakDownId = breakdown?.id;
        breakdown?.sub_assessment_breakdown_dtos?.forEach((subBreakdown) => {
          const subBreakdownId = subBreakdown?.id;
          const minPayload = {
            assessment_breakdown_id: breakDownId,
            name: subBreakdown?.name,
            max_score: subBreakdown?.max_score,
            order: subBreakdown?.order,
          };
          if (subBreakdownId) minPayload['id'] = subBreakdownId;
          subAssessmentBreakdownList.push(minPayload);
        });
      });
    });

    const payload = {
      class_level_id: subject?.extra?.classLevelId,
      arm_id: subject?.extra?.armId,
      subject_id: subject?.value,
      term_id: currentTerm?.term_id,
      sub_assessment_breakdown_data: subAssessmentBreakdownList,
    };

    const { success } = await saveSubBreakdown(payload);

    if (success) {
      const payload = {
        classLevelId: subject?.extra?.classLevelId,
        armId: subject?.extra?.armId,
        subjectId: subject?.value,
        termId: currentTerm?.term_id,
      };
      if (payload?.termId) fetchBreakDown(payload);
    }
  };

  const { assessment_format, assessments_and_breakdowns } = breakdownObj;
  const isEnabled = assessment_format?.enable_sub_breakdown;
  return (
    <>
      <Box pad="13px 26px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
        <Grid default="max-content auto">
          <Box>
            <Box margin="0 0 4px 0">
              <Text size="14px" style={{ fontWeight: '500' }}>
                {' '}
                {subject?.label}
              </Text>
              &nbsp; &#x2022; &nbsp;
              <Text>
                {subject?.extra?.classLevelName} {subject?.extra?.armName}
              </Text>
            </Box>
            <Text style={{ fontWeight: '500' }}>{assessment_format?.assessment_format_name}</Text>
          </Box>
          <Box width="auto" display="flex">
            {isEnabled && (
              <Button
                style={{ margin: 'auto 0 auto auto' }}
                disabled={loadingSave || JSON.stringify(breakdownObj) === originObj}
                progress={loadingSave}
                onClick={() => onSubmit()}
              >
                Save Changes
              </Button>
            )}
          </Box>
        </Grid>
      </Box>

      <Box pad="15px 26px" style={{ overflowY: 'scroll', maxHeight: 'calc(100vh - 143px)' }}>
        {loadingAssessmentBreakdown ? (
          <Box display="flex" width="100%" alignItems="center" pad="20px 0">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <>
            {assessment_format?.assessment_format_name && !isEnabled ? (
              <Box
                pad="12px"
                background={'#EEDEFE'}
                margin="10px 0 30px 0"
                display="flex"
                style={{ borderRadius: Theme.SecondaryRadius }}
              >
                <Box>
                  <Text size={Theme.H3}>
                    <i className="saf-info-circle" />{' '}
                  </Text>
                </Box>
                <Box>
                  <Text block size="14px" style={{ fontWeight: '500' }}>
                    Sub Assessment Breakdown is disabled.
                  </Text>
                  <Spacer space={3} />
                  <Text size={Theme.Paragraph}>
                    This settings allows teachers to create more subject breakdown for their
                    assessment
                  </Text>
                </Box>
              </Box>
            ) : null}
            <Tabs padContent="20px 0" bgColor={Theme.PrimaryWhite}>
              {assessments_and_breakdowns?.map((elem, assessmentIndex) => {
                const { assessment, breakdowns } = elem;
                return (
                  <div
                    // @ts-ignore
                    label={
                      <Text>
                        {assessment?.assessment_name} <b>[{assessment?.percentage || 0}%]</b>
                      </Text>
                    }
                    key={assessmentIndex}
                    persist={false}
                  >
                    {breakdowns?.map((breakdown, breakdownIndex) => {
                      return (
                        <BreakdownCard
                          key={breakdownIndex}
                          breakdown={breakdown}
                          assessmentIndex={assessmentIndex}
                          breakdownIndex={breakdownIndex}
                          updateSubAssessment={updateSubAssessment}
                          addSubAssessment={addSubAssessment}
                          deleteSubAssessment={deleteSubAssessment}
                          disabled={!isEnabled}
                          loadingDelete={loadingDelete}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </Tabs>
          </>
        )}
      </Box>
    </>
  );
};
