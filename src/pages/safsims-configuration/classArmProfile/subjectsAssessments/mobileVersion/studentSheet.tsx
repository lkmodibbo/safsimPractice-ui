import { Avatar, Box, Button, Text, TextArea } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { refetchScores } from 'redux/score-entry/actions';
import AssessmentItemMobile from '../components/assessmentItemMobile';

const StudentSheet = (props) => {
  const {
    close,
    name,
    photo,
    sort,
    assessments,
    total,
    editSubject,
    setSubject,
    comment,
    setComment,
    subject,
    publishLocalData,
    buttonLoading,
  } = props;

  const dispatch = useDispatch();
  const refetchScoresOnTabChange = useCallback(() => dispatch(refetchScores()), [dispatch]);

  return (
    <div className="gb_assess">
      <div className="gb_student">
        <Avatar
          src={photo}
          round
          size="30px"
          // style={{ background: "#ececec" }}
          name={name}
        />
        <div style={{ marginLeft: '-20px' }}>
          <Text bold block>
            {name}
          </Text>
          <Text size="0.8em">Assessment Records</Text>
        </div>
        <div>
          <Button pale color="rgba(255, 255, 255, 0)" fontColor="#454545" onClick={close}>
            {' '}
            close{' '}
          </Button>
          <Button
            onClick={() =>
              publishLocalData(() => {
                refetchScoresOnTabChange();
                close();
              })
            }
            progress={buttonLoading}
          >
            Save
          </Button>
        </div>
      </div>
      <div className="gb_grade">
        {assessments?.sort(sort).map((assElem, assIndex) => (
          <AssessmentItemMobile
            assElem={assElem}
            assIndex={assIndex}
            assessments={assessments}
            editSubject={editSubject}
            sort={sort}
            isMobile
          />
        ))}
        <Box pad="20px">
          <Box
            width="30%"
            style={{
              border: `1px solid ${lighten(0.2, Theme.PrimaryGrey)}`,
              borderRadius: '3px',
            }}
          >
            <Box
              colSpan="4"
              style={{
                borderBottom: `1px solid ${lighten(0.2, Theme.PrimaryGrey)}`,
                padding: '15px',
                background: `${lighten(0.3, Theme.PrimaryGrey)}`,
                borderRadius: '3px 3px 0 0',
              }}
            >
              <Text bold size="12px" color={Theme.PrimaryGrey}>
                Total Score
              </Text>
            </Box>
            <Box pad="10px">
              <Text bold size="18px">
                {total}
              </Text>
            </Box>
          </Box>
        </Box>
        <Box pad="40px 20px">
          <TextArea
            name="comment"
            label="Comment"
            width="100%"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onBlur={() => {
              if (typeof comment === 'string') {
                setSubject({ ...subject, subject_comment: comment });
              }
            }}
            required
          />
        </Box>
      </div>
    </div>
  );
};

export default StudentSheet;
