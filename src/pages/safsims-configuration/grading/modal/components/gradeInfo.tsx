import { Box, Button, Grid, Text } from '@flexisaf/flexibull2';
import { FlexiColor } from 'components/colorpicker';
import { Theme } from 'config/theme';
import { EvaluationDto } from 'generated';
import { useEffect, useState } from 'react';
import { onlyNumbers } from 'utils/utils';
import { IData } from '../../gradingFormat';
import { ModInput, ModSelect, ModTextArea } from '../../styles';

type GradeInfoProps = {
  submitGrade: (data) => void;
  removeGrade: (data) => void;
  grades: IData[];
  selectedEvaluation: EvaluationDto[];
  grade: IData;
  editId: string | undefined;
};

type EvalItem = {
  title: string;
  id: string;
  eval_Item: {
    label: string;
    value: string;
    evaluation_id?: string;
    key?: string;
    id?: string;
  };
};

const GradeInfo = ({
  submitGrade,
  removeGrade,
  grades,
  selectedEvaluation,
  grade,
  editId,
}: GradeInfoProps) => {
  const [collapse, setCollapse] = useState<boolean>(false);
  const [letterGrade, setLetterGrade] = useState<string>(grade ? grade?.letterGrade : '');
  const [remark, setRemark] = useState<string>(grade ? grade?.remark : '');
  const [teacherComment, setTeacherComment] = useState<string>(grade ? grade?.teacherComment : '');
  const [principalComment, setPrincipalComment] = useState<string>(
    grade ? grade?.principalComment : '',
  );
  const [startRange, setStartRange] = useState<number>(grade ? grade?.startRange : 0);
  const [endRange, setEndRange] = useState<number>(grade ? grade.endRange || 0 : 0);
  const [color, setColor] = useState<string>(grade ? grade.color : '');
  const [evaluationItem, setEvaluationItem] = useState<EvalItem[]>(
    grade ? grade.evaluationItem || [] : [],
  );

  const onChange = () => {
    const newGrade = {
      letterGrade,
      remark,
      startRange,
      endRange,
      teacherComment,
      principalComment,
      id: grade.id,
      color,
      evaluationItem,
    };
    submitGrade(newGrade);
  };

  const updateEvaluationItem = (newObj) => {
    const newObjId = newObj.id;

    const index = evaluationItem?.findIndex((obj) => obj.id === newObjId);

    if (index !== -1) {
      const copy = [...evaluationItem];
      copy[index] = newObj;
      setEvaluationItem(copy);
    } else {
      setEvaluationItem([...evaluationItem, newObj]);
    }
  };

  useEffect(() => {
    onChange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color, evaluationItem]);

  useEffect(() => {
    if (selectedEvaluation) {
      const updatedList = evaluationItem?.filter((item1) =>
        selectedEvaluation.some((item2) => item1.id === item2.id),
      );
      setEvaluationItem(updatedList);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEvaluation]);

  return (
    <Box pad="10px 0">
      <Grid default="auto 1fr">
        <Box
          background="#FAFAFA"
          style={{
            // overflow: 'hidden',
            border: `1px solid ${Theme.PrimaryBorderColor}`,
            borderRadius: Theme.SecondaryRadius,
          }}
        >
          <Box
            background={Theme.PrimaryWhite}
            pad="0 20px"
            height="53px"
            style={{
              borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
              borderRadius: '5px 5px 0 0',
            }}
          >
            <Grid default="repeat(3, max-content) auto max-content" gap="8px" alignItems="center">
              <Box>
                <Text size="14px" style={{ fontWeight: '500' }}>
                  Grade:{' '}
                </Text>
                <ModInput
                  width="150px"
                  placeholder="e.g A, B"
                  type="text"
                  value={letterGrade}
                  onChange={(e) => {
                    setLetterGrade(e.target.value);
                  }}
                  onBlur={onChange}
                />
              </Box>
              <Box>
                <Text size="14px" style={{ fontWeight: '500' }}>
                  Score range:{' '}
                </Text>
                <ModInput
                  disabled
                  width="100px"
                  placeholder="0"
                  type="number"
                  value={startRange}
                  onKeyUp={(e) => onlyNumbers(e)}
                />
              </Box>
              <Box>
                <Text size="14px" style={{ fontWeight: '500' }}>
                  to:{' '}
                </Text>
                <ModInput
                  width="100px"
                  placeholder="to"
                  type="number"
                  onKeyUp={(e) => onlyNumbers(e)}
                  value={endRange}
                  max={100}
                  step="1"
                  onChange={(e) => {
                    setEndRange(e.target.value);
                  }}
                  onBlur={onChange}
                />
              </Box>
              <div />
              <Button
                height={32}
                color={Theme.PrimaryBorderColor}
                fontColor={Theme.PrimaryFontColor}
                onClick={() => setCollapse(!collapse)}
              >
                {collapse ? 'Expand' : 'Collapse'}
              </Button>
            </Grid>
          </Box>
          <Box
            background={Theme.PrimaryWhite}
            pad="0 20px"
            height="53px"
            style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
          >
            <Grid default="1fr 1fr" gap="8px" alignItems="center">
              <Box display="flex" style={{ alignItems: 'center' }}>
                <Text size="14px" style={{ fontWeight: '500' }}>
                  Remark:
                </Text>
                <ModInput
                  width="477px"
                  placeholder=" e.g Excellent, Poor"
                  value={remark}
                  onChange={(e) => {
                    setRemark(e.target.value);
                  }}
                  onBlur={onChange}
                />
              </Box>
              <Box display="flex" style={{ alignItems: 'center' }}>
                <Text size="14px" style={{ fontWeight: '500' }}>
                  Grade color:
                </Text>

                <FlexiColor
                  colors={[
                    `${Theme.PrimaryFontColor}`,
                    `${Theme.PrimaryColor}`,
                    `${Theme.PrimaryGreen}`,
                    `${Theme.PrimaryRed}`,
                    `${Theme.PrimaryOrange}`,
                    `${Theme.PrimaryYellow}`,
                  ]}
                  handleChange={(val: string) => {
                    setColor(val);
                  }}
                  color={color}
                />
              </Box>
            </Grid>
          </Box>
          {collapse ? null : (
            <>
              {selectedEvaluation.length ? (
                <Box
                  background={Theme.PrimaryWhite}
                  pad="0 20px"
                  style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Grid default="repeat(3, 1fr)">
                    {selectedEvaluation.map((item, index) => {
                      const editData = grade.evaluationItem?.filter((item1) => {
                        return item.evaluation_items?.some((_) => item1.id === item.id);
                      });

                      const label = editData ? editData[0]?.eval_Item.value : '';
                      const value = editData ? editData[0]?.eval_Item.id : '';
                      const id = editData ? editData[0]?.eval_Item.id : '';

                      return (
                        <Box
                          display="flex"
                          style={{ alignItems: 'center' }}
                          key={`${index}-${grade?.letterGrade}`}
                        >
                          <Text size="14px" style={{ fontWeight: '500' }}>
                            {item.title}:
                          </Text>
                          <ModSelect
                            defaultValue={{
                              label,
                              value,
                              // id,
                            }}
                            options={item?.evaluation_items?.map((evaluationItem) => {
                              return {
                                value: evaluationItem?.id,
                                id: evaluationItem?.id,
                                label: evaluationItem?.value,
                              };
                            })}
                            onChange={(e) =>
                              updateEvaluationItem({
                                title: item.title,
                                id: item.id,
                                eval_Item: { label: e.label, value: e.value, id: e.id },
                              })
                            }
                            onBlur={onChange}
                          />
                        </Box>
                      );
                    })}
                  </Grid>
                </Box>
              ) : null}
              <Box
                background={Theme.PrimaryWhite}
                pad="0 20px"
                style={{ borderRadius: '0 0 5px 5px' }}
              >
                <Grid default="1fr 1fr">
                  <Box
                    pad="20px 0"
                    style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
                  >
                    <Text block size="14px" style={{ fontWeight: '500' }}>
                      Teacher's Comment
                    </Text>
                    <ModTextArea
                      placeholder="e.g This is good, keep it up"
                      value={teacherComment}
                      onChange={(e) => {
                        setTeacherComment(e.target.value);
                      }}
                      onBlur={onChange}
                    />
                  </Box>
                  <Box pad="20px 0">
                    <Text block size="14px" style={{ fontWeight: '500' }}>
                      Principal's Comment
                    </Text>
                    <ModTextArea
                      placeholder="e.g This is good, keep it up"
                      value={principalComment}
                      onChange={(e) => {
                        setPrincipalComment(e.target.value);
                      }}
                      onBlur={onChange}
                      style={{ borderRadius: '0 0 5px 0' }}
                    />
                  </Box>
                </Grid>
              </Box>
            </>
          )}
        </Box>
        {grade.id !== grades[0].id && (
          <Box pad="10px 20px" height="53px">
            <Button
              color={Theme.PrimaryRed}
              height={32}
              iconLeft={
                <Text>
                  <span className="saf-trash" />
                </Text>
              }
              onClick={() => removeGrade(grade.id)}
            >
              Delete
            </Button>
          </Box>
        )}
      </Grid>
    </Box>
  );
};

export default GradeInfo;
