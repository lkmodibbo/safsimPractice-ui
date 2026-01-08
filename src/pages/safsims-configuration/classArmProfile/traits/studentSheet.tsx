import { Box, Button, Notify, Text, TextArea } from '@flexisaf/flexibull2';
import { TraitSelector } from 'components/Selector';
import { Theme } from 'config/theme';
import { ITraitDefinition } from 'pages/safsims-configuration/session-terms/session-initialization/modal/components/interfaces';
import { ProfileImg } from 'pages/staff-management/styles';
import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';

const GradeGuide = styled.div`
  border-radius: 5px;
  border: 1px solid ${Theme.PrimaryBorderColor};
  margin: 20px;
  width: auto;
  max-width: 93%;
  height: fit-content;

  & .grade-cell {
    width: 80px;
    border-right: 1px solid ${Theme.PrimaryBorderColor};

    &:last-child {
      border-right: none;
    }

    & .grade-star {
      font-size: 8px;
      line-height: 10px;
      font-style: normal;
      color: #7a8599;
      letter-spacing: -0.1em;

      &.dim {
        opacity: 0.15;
      }
    }
  }
`;

interface IListOfStudents {
  id: string;
  name: string;
  code: string;
  photo: string | undefined;
}

interface IProps {
  traits: ITraitDefinition[];
  student: IListOfStudents | null;
  classLevelTraitsRating: any;
  traitName: string;
  term_id: string;
  saveStudentTraitAssessment: (data: any) => void;
  buttonLoading: boolean;
  currentStudentAssessment: any;
}

const StudentSheet = (props: IProps) => {
  const {
    traits,
    student,
    classLevelTraitsRating,
    traitName,
    term_id,
    saveStudentTraitAssessment,
    buttonLoading,
    currentStudentAssessment,
  } = props;

  const [comment, setComment] = useState<string>('');
  const [studentee, setStudent] = useState<IListOfStudents | null>(props.student);
  const [trait_assessment_requests, setAssessmentRequests] = useState(
    currentStudentAssessment
      ? currentStudentAssessment.subTraits.map((item) => {
          return {
            comments: item.comments,
            trait_definition_id: item.id,
            trait_rating_definition_id: item.trait_rating_definition_id,
            group_comments: currentStudentAssessment.groupComment,
          };
        })
      : [],
  );
  const [groupComment, setGroupComment] = useState<string>(
    currentStudentAssessment ? currentStudentAssessment.groupComment : '',
  );

  useEffect(() => {
    setStudent(student);
    return () => {
      setStudent(null);
    };
  }, [student]);

  const getSubTraitValues = (id) => {
    const vals =
      currentStudentAssessment && currentStudentAssessment.subTraits
        ? currentStudentAssessment.subTraits.find((elem) => elem.id === id)
        : { selected: null, comments: null };
    return vals;
  };

  const handleAssessmentRequest = (val) => {
    if (val.trait_definition_id) {
      // For a selected value, add or update the entry in the state
      const filteredAssessment = trait_assessment_requests.filter(
        (item) => item.trait_definition_id !== val.trait_definition_id,
      );
      setAssessmentRequests([...filteredAssessment, val]);
    }
  };

  const saveTraitAssessment = () => {
    const trait_assessment_data = trait_assessment_requests.map((item) => {
      return {
        comments: item.comments,
        trait_definition_id: item.trait_definition_id,
        trait_rating_definition_id: item.trait_rating_definition_id,
        group_comments: groupComment,
      };
    });
    const data = {
      term_id,
      student_id: student?.id,
      trait_assessment_requests: trait_assessment_data,
    };

    saveStudentTraitAssessment({
      data,
      callback: () => {
        Notify('Student Trait Assessments saved succesfully', { position: 'top-right' });
      },
    });
  };

  const ratingCount = useMemo(
    () => classLevelTraitsRating?.trait_rating_definitions?.length ?? 0,
    [classLevelTraitsRating],
  );

  return (
    <>
      <div className="gb_student">
        <ProfileImg
          src={studentee?.photo}
          height="40px"
          width="40px"
          style={{ background: '#ececec' }}
        />
        <div>
          <Text bold block>
            {studentee?.name}
          </Text>
          <Text size="0.8em">{traitName} Assessment Records</Text>
        </div>
        <div>
          <Button
            disabled={!trait_assessment_requests.length}
            onClick={saveTraitAssessment}
            progress={buttonLoading}
          >
            Save Record
          </Button>
        </div>
      </div>
      <div className="gb_grade">
        <div className="gb_grade_grid">
          <GradeGuide>
            <Box pad="15px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text bold block size="14px">
                {' '}
                Grade Rating Guide{' '}
              </Text>
            </Box>
            <Box display="inline-flex">
              {classLevelTraitsRating?.trait_rating_definitions?.map((item, index) => {
                return (
                  <div className="grade-cell">
                    <Box
                      pad="10px"
                      style={{
                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                      }}
                    >
                      {Array.from({ length: ratingCount }, (_a, index) => {
                        return (
                          <i
                            className={`grade-star ${
                              ratingCount > item?.rating_order + index - 1 ? '' : 'dim'
                            } `}
                          >
                            ★
                          </i>
                        );
                      })}
                    </Box>
                    <Box pad="10px">
                      <Text color={Theme.PrimaryGrey} size="10px">
                        {item?.rating} : {item?.comment}
                      </Text>
                    </Box>
                  </div>
                );
              })}
            </Box>
          </GradeGuide>
          <div />
          <div />
          {traits
            ?.sort((a, b) => a.td_order - b.td_order)
            ?.map((elem, _index) => {
              return (
                <TraitSelector
                  title={elem.definition}
                  ratings={classLevelTraitsRating.trait_rating_definitions}
                  type={classLevelTraitsRating?.trait_rating.rating_name}
                  name={elem.id}
                  onChange={(val) => handleAssessmentRequest(val)}
                  value={getSubTraitValues(elem.id)}
                  key={elem?.id}
                />
              );
            })}
        </div>
      </div>
      <div className="gb_comment">
        <Box maxWidth="500px">
          <Text className="gb_comment_label">
            <i className="saf-message-2" style={{ fontSize: '16px' }} /> General subject Comment on{' '}
            {traitName}
          </Text>
          <TextArea
            placeholder="Teacher's comment"
            block
            value={groupComment}
            onChange={(val) => setGroupComment(val.target.value)}
          ></TextArea>
        </Box>
      </div>
    </>
  );
};

export default StudentSheet;
