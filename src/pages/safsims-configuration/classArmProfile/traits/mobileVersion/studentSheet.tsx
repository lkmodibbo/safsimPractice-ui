import { Avatar, Box, Button, Notify, Text, TextArea } from '@flexisaf/flexibull2';
import { TraitSelector } from 'components/Selector';
import { Theme } from 'config/theme';
import { ITraitDefinition } from 'pages/safsims-configuration/session-terms/session-initialization/modal/components/interfaces';
import { useEffect, useState } from 'react';
import styled from 'styled-components';

const GradeGuide = styled.span`
  border-radius: 5px;
  border: 1px solid ${Theme.PrimaryBorderColor};
  margin: 20px;
  max-width: 100%;
  height: fit-content;

  & .grade-cell {
    width: auto;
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
  code?: string;
  photo: string | undefined;
}

interface IProps {
  close: () => void;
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
    close,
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
  const [groupComment, setGroupComment] = useState(
    currentStudentAssessment ? currentStudentAssessment.groupComment : null,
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
        close();
        Notify('Student Trait Assessments saved succesfully', { position: 'top-right' });
      },
    });
  };

  return (
    <>
      <div className="gb_student">
        <Avatar
          round
          src={studentee?.photo}
          size="30px"
          // style={{ background: "#ececec" }}
          name={studentee?.name}
        />
        <div style={{ marginLeft: '-20px' }}>
          <Text bold block>
            {studentee?.name}
          </Text>
          {/* <Text size="0.8em">{traitName} Assessment Records</Text> */}
        </div>
        <div>
          <Button pale color="rgba(255, 255, 255, 0)" fontColor="#454545" onClick={close}>
            {' '}
            close{' '}
          </Button>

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
              <div className="grade-cell">
                <Box
                  pad="10px"
                  style={{
                    borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <i className="grade-star">★</i>
                  <i className="grade-star dim">★</i>
                  <i className="grade-star dim">★</i>
                  <i className="grade-star dim">★</i>
                  <i className="grade-star dim">★</i>
                </Box>
                <Box pad="10px">
                  <Text color={Theme.PrimaryGrey} size="10px">
                    Very Poor
                  </Text>
                </Box>
              </div>
              <div className="grade-cell">
                <Box
                  pad="10px"
                  style={{
                    borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <i className="grade-star">★</i>
                  <i className="grade-star">★</i>
                  <i className="grade-star dim">★</i>
                  <i className="grade-star dim">★</i>
                  <i className="grade-star dim">★</i>
                </Box>
                <Box pad="10px">
                  <Text color={Theme.PrimaryGrey} size="10px">
                    Poor
                  </Text>
                </Box>
              </div>
              <div className="grade-cell">
                <Box
                  pad="10px"
                  style={{
                    borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <i className="grade-star">★</i>
                  <i className="grade-star ">★</i>
                  <i className="grade-star ">★</i>
                  <i className="grade-star dim">★</i>
                  <i className="grade-star dim">★</i>
                </Box>
                <Box pad="10px">
                  <Text color={Theme.PrimaryGrey} size="10px">
                    Good
                  </Text>
                </Box>
              </div>
              <div className="grade-cell">
                <Box
                  pad="10px"
                  style={{
                    borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <i className="grade-star">★</i>
                  <i className="grade-star">★</i>
                  <i className="grade-star">★</i>
                  <i className="grade-star">★</i>
                  <i className="grade-star dim">★</i>
                </Box>
                <Box pad="10px">
                  <Text color={Theme.PrimaryGrey} size="10px">
                    Very Good
                  </Text>
                </Box>
              </div>
              <div className="grade-cell">
                <Box
                  pad="10px"
                  style={{
                    borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <i className="grade-star">★</i>
                  <i className="grade-star">★</i>
                  <i className="grade-star">★</i>
                  <i className="grade-star">★</i>
                  <i className="grade-star">★</i>
                </Box>
                <Box pad="10px">
                  <Text color={Theme.PrimaryGrey} size="10px">
                    Excellent
                  </Text>
                </Box>
              </div>
            </Box>
          </GradeGuide>

          {traits
            .sort((a, b) => a.td_order - b.td_order)
            .map((elem, index) => {
              return (
                <TraitSelector
                  title={elem.definition}
                  ratings={classLevelTraitsRating.trait_rating_definitions}
                  type={classLevelTraitsRating?.trait_rating.rating_name}
                  name={elem.id}
                  onChange={(val) => handleAssessmentRequest(val)}
                  value={getSubTraitValues(elem.id)}
                  key={`${elem?.id}-${index}`}
                />
              );
            })}
        </div>
      </div>
      <div className="gb_comment">
        <Box maxWidth="500px">
          <Text className="gb_comment_label">
            <i className="saf-message-2" style={{ fontSize: '16px' }} /> General subject Comment on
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
