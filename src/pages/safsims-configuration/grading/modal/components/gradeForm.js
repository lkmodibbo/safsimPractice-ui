import {
  Box,
  Grid,
  Input,
  MultiTooltip,
  MultiTooltiptext,
  Spacer,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { FlexiColor } from 'components/colorpicker';
import TraitGroup from 'components/traitCollapsible';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { onlyNumbers } from 'utils/utils';

const SectionArea = styled.div`
  margin-top: 10px;
  width: 100%;
  border-radius: 10px;
  border: 2px dashed ${Theme.PrimaryColor};
  padding: ${(props) => props.pad};
  background: ${lighten(0.5, Theme.PrimaryColor)};
`;

const Del = styled.div`
  margin-top: 10px;
  border-radius: 10px;
  padding: 10px;
  background: ${Theme.PrimaryRed};
  color: #ffffff;
`;
const FormCell = styled.div`
  background-color: #fff;
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  width: 100%;
`;

const NakedInput = styled(Input)`
  background: transparent;
  border: none;
  outline: none;
  width: 100%;
`;
const NakedTextArea = styled(TextArea)`
  background: transparent;
  border: none;
  outline: none;
  width: 100%;
  resize: none;
`;

const CloseBtn = styled.div`
  padding: 5px 4px;
  color: #fff;
  cursor: pointer;
  background-color: ${Theme.PrimaryRed};
  border-radius: 50px;
`;

const GradeForm = ({ submitGrade, removeGrade, grades, isEdit, grade, latest }) => {
  const [error, setError] = useState('');
  const disabled = isEdit ? false : latest !== grade.id && grades.length > 1;
  const editEnable = isEdit && grade.id !== latest;

  const [letterGrade, setLetterGrade] = useState(grade ? grade?.letterGrade : '');
  const [remark, setRemark] = useState(grade ? grade?.remark : '');
  const [teacherComment, setTeacherComment] = useState(grade ? grade?.teacherComment : '');
  const [principalComment, setPrincipalComment] = useState(grade ? grade?.principalComment : '');
  const [startRange, setStartRange] = useState(grade ? grade?.startRange : 0);
  const [endRange, setEndRange] = useState(grade ? grade?.endRange : 0);
  const [color, setColor] = useState(grade ? grade.color : '');

  const onChange = () => {
    const letterExists = grades.find((grade) => grade.letterGrade === letterGrade);
    const colorExists = grades.find((grade) => grade.color === color);
    const isLessOrEqual = endRange <= startRange;
    const isGreaterThanMax = endRange > 100;
    if (letterExists && letterExists?.letterGrade?.length > 0 && letterExists?.id !== grade.id)
      setError(`The grade letter "${letterGrade}" already exists.`);
    else if (isLessOrEqual) setError(`End range cannot be less than or equal to start range.`);
    else if (isGreaterThanMax) setError(`End range cannot be greater than 100.`);
    else {
      setError('');
      const newGrade = {
        letterGrade,
        remark,
        startRange,
        endRange,
        teacherComment,
        principalComment,
        id: grade.id,
        color,
      };
      submitGrade(newGrade);
    }
  };

  useEffect(() => {
    onChange();
  }, [color]);

  return (
    <Box margin="20px 0px">
      <TraitGroup
        open={true}
        title={
          <React.Fragment>
            <Text block uppercase size="10px" color={Theme.PrimaryGrey} style={{ fontWeight: 300 }}>
              Score Range
              <Text bold color={Theme.PrimaryRed} style={{ margin: '-4px 0 0 2px' }}>
                *
              </Text>
            </Text>
            <Spacer space={10} />
            <Grid default="90px 90px 15px" sm="70px 70px 15px" alignItems="center">
              <Input
                required
                disabled
                height="32px"
                placeholder="from"
                type="number"
                onKeyUp={(e) => onlyNumbers(e)}
                value={startRange}
                style={{ fontSize: '12px' }}
              />
              <Input
                required
                disabled={disabled || editEnable}
                height="32px"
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
                style={{ fontSize: '12px' }}
              />
              <MultiTooltip>
                <Text size={Theme.H5} color={Theme.PrimaryGrey}>
                  <i className="saf-info-circle" />
                </Text>
                <MultiTooltiptext rightEnd>
                  <Box align="left" pad="0 10px">
                    <Text block size={Theme.Small}>
                      <b>EXCLUSIVE NOTE:</b>
                    </Text>
                    <Spacer space={5} />
                    The system will exclude this value for this grade range, it will be the start of
                    the next grade range.
                  </Box>
                </MultiTooltiptext>
              </MultiTooltip>
            </Grid>
          </React.Fragment>
        }
        remove={
          latest === grade.id && (
            <CloseBtn onClick={() => removeGrade(grade.id)}>
              {' '}
              <i className="saf-trash" />{' '}
            </CloseBtn>
          )
        }
      >
        <FormCell>
          <Box display="flex" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Box
              width="35%"
              pad="13px 20px 0"
              style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              <NakedInput
                required
                spaceTop
                spaceBottom
                disabled={disabled}
                placeholder="eg: A, B"
                label={
                  <Text size="10px" color={Theme.PrimaryGrey} style={{ fontWeight: 300 }}>
                    Grade
                  </Text>
                }
                style={{ fontSize: '12px' }}
                value={letterGrade}
                onChange={(e) => {
                  setLetterGrade(e.target.value);
                }}
                onBlur={onChange}
              />
            </Box>
            <Box width="65%" pad="13px 20px 0">
              <NakedInput
                required
                spaceTop
                spaceBottom
                disabled={disabled}
                placeholder="eg: Excellent, Poor"
                label={
                  <Text size="10px" color={Theme.PrimaryGrey} style={{ fontWeight: 300 }}>
                    Remark
                  </Text>
                }
                style={{ fontSize: '12px' }}
                value={remark}
                onChange={(e) => {
                  setRemark(e.target.value);
                }}
                onBlur={onChange}
              />
            </Box>
          </Box>
          <Box pad="10px 20px">
            <Text block uppercase size="10px" color={Theme.PrimaryGrey} style={{ fontWeight: 300 }}>
              Grade Color
              <Text bold color={Theme.PrimaryRed} style={{ margin: '-4px 0 0 2px' }}>
                *
              </Text>
            </Text>
            <Spacer space={10} />
            <FlexiColor
              colors={[
                `${Theme.PrimaryFontColor}`,
                `${Theme.PrimaryColor}`,
                `${Theme.PrimaryGreen}`,
                `${Theme.PrimaryRed}`,
                `${Theme.PrimaryOrange}`,
                `${Theme.PrimaryYellow}`,
              ]}
              handleChange={(val) => {
                setColor(val);
              }}
              color={color}
            />
          </Box>
        </FormCell>

        <FormCell style={{ marginTop: '20px' }}>
          <Box pad="10px 20px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <NakedTextArea
              spaceBottom
              // disabled={disabled}
              height="10px"
              placeholder="e.g This is good, keep it up"
              label={
                <Text size="10px" color={Theme.PrimaryGrey} style={{ fontWeight: 300 }}>
                  Teacher's Comment
                </Text>
              }
              desc={
                <Text>
                  <b>NOTE</b>: Adding a comment here automatically checks each students' final grade
                  and sets the form teacher's comment on the student's end of term report that
                  matches that particular grade range.{' '}
                </Text>
              }
              spaceTop="60px"
              value={teacherComment}
              onChange={(e) => {
                setTeacherComment(e.target.value);
              }}
              onBlur={onChange}
              style={{ fontSize: '12px' }}
            />
          </Box>
          <Box pad="10px 20px 0">
            <NakedTextArea
              spaceBottom
              // disabled={disabled}
              height="38px"
              placeholder="e.g There's room for improvement"
              label={
                <Text size="10px" color={Theme.PrimaryGrey} style={{ fontWeight: 300 }}>
                  Principal's Comment
                </Text>
              }
              desc={
                <Text>
                  <b>NOTE</b>: Adding a comment here automatically checks each students' final grade
                  and sets the principal's comment on the student’s end of term report that matches
                  that particular grade range.{' '}
                </Text>
              }
              spaceTop="60px"
              style={{ fontSize: '12px' }}
              value={principalComment}
              onChange={(e) => {
                setPrincipalComment(e.target.value);
              }}
              onBlur={onChange}
            />
          </Box>
        </FormCell>
      </TraitGroup>
    </Box>
  );
};

export default GradeForm;
