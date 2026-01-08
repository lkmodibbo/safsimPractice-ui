import {
  Avatar,
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalFooter,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import useTermComment from 'pages/safsims-configuration/classArmProfile/hooks/useTermComment';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { select_safsims_results_approval } from 'redux/privileges/selectors';
import { PRIVILEGES } from 'utils/privileges';
import { nameOrder, removeDuplicates } from 'utils/utils';
import { ResultBookLayout } from './../../safsims-configuration/classArmProfile/styles/result';
import { studentSubjectTraitsType } from './class-arm';

type Props = {
  open: boolean;
  warningModal: boolean;
  approvalButtonLoader: boolean;
  earlyYears: boolean;
  close(): void;
  handleRecallModal(): void;
  handleResultApproval(status: boolean, studentId: string | undefined): void;
  handleGroupingTraits(arg0: any): any;
  results: studentSubjectTraitsType | undefined;
  classLevel?: string;
  term?: any;
  traitGroup?: any;
};

const StudentSubjectTraits = ({
  open,
  close,
  results,
  handleGroupingTraits,
  handleResultApproval,
  classLevel,
  earlyYears,
  approvalButtonLoader,
  warningModal,
  handleRecallModal,
  term,
  traitGroup,
}: Props) => {
  const userCanApproveResult = useSelector(select_safsims_results_approval);

  const { comments } = useTermComment({
    student: results?.student,
    classInfo: term?.value,
    traitGroup,
  });

  const { checkPermission } = usePermissions();
  const resultApprove_P = useMemo(
    () => checkPermission(PRIVILEGES.RESULT_APPROVE),
    [checkPermission],
  );

  const headTeacherComment =
    comments?.find((item) => item.staff_comment_type === 'PRINCIPAL_COMMENT')?.comments ?? '';
  const formTeacherComment =
    comments?.find((item) => item.staff_comment_type === 'FORM_TEACHER_COMMENT')?.comments ?? '';

  let subject_traits: any[] = [];
  let traitsData: any[] = [];
  if (earlyYears) {
    traitsData = handleGroupingTraits(results?.scores);
  } else {
    const allTraits = results?.traitData?.length
      ? removeDuplicates(
          results.traitData.flatMap((traitItem) => {
            return traitItem?.scores?.map((child) => child?.subject_trait?.subject);
          }),
          'id',
        )
      : [];

    subject_traits = allTraits?.map((trait, index) => {
      const arrOfTraits = results?.traitData?.flatMap((traitItem) => {
        return traitItem.scores?.filter(
          (student) => student?.subject_trait?.subject?.id === trait?.id,
        );
      });
      const subTraits = arrOfTraits?.map((item) => ({
        comments: item?.remark,
        id: item?.subject_trait?.id,
        rating: item?.rating,
        name: item?.subject_trait?.title,
      }));

      return {
        id: trait?.id,
        name: trait?.subject_name,
        comment: results?.traitData?.[index]?.comments,
        subTraits,
      };
    });
  }

  const tableData = earlyYears ? traitsData : subject_traits;

  const studentName = open ? nameOrder({ data: results?.student }) : '';
  return (
    <Modal open={open} onClose={close} center={false}>
      <ModalBody width="80vw">
        <Box pad="20px 0px 0px 0px">
          <Grid
            default="max-content auto 1fr"
            style={{
              alignItems: 'center',
              padding: '0px 20px 10px 20px',
            }}
          >
            <Box>
              <Avatar src="" name={studentName} margin="0 10px" size="60px" round />
            </Box>
            <Box>
              <Text size="10px" bold block style={{ margin: '5px 0' }} color={Theme.PrimaryColor}>
                {' '}
                {results?.student?.student_id}{' '}
              </Text>
              <Text color={Theme.PrimaryFontColor} bold block size="20px">
                {' '}
                {studentName}{' '}
              </Text>
              <Text color={Theme.PrimaryGrey} size="10px" bold block style={{ margin: '5px 0' }}>
                {' '}
                {classLevel}
              </Text>
            </Box>

            <PermissionChecker permission={resultApprove_P}>
              <Box align="right">
                <Button
                  spaceRight
                  // @ts-ignore
                  color={results?.student?.status === 'APPROVED' ? '#D81E5B' : '#3FAA9E'}
                  progress={approvalButtonLoader}
                  onClick={() => {
                    // @ts-ignore
                    if (results?.student?.status === 'APPROVED') {
                      handleRecallModal();
                    } else {
                      handleResultApproval(
                        // @ts-ignore
                        results?.student?.status === 'APPROVED',
                        results?.student?.id,
                      );
                    }
                  }}
                  iconLeft={<i className="saf-like-shapes" style={{ fontSize: '15px' }} />}
                >
                  <Text>
                    {
                      // @ts-ignore
                      results?.student?.status === 'APPROVED'
                        ? 'Recall Student Results'
                        : 'Approve Student Results'
                    }
                  </Text>
                </Button>
              </Box>
            </PermissionChecker>
          </Grid>
        </Box>

        <ResultBookLayout>
          <div className="gb_grade">
            <div className="gb_result" style={{ maxHeight: '500px', overflowY: 'auto' }}>
              <table>
                {tableData.map((elem, index) => {
                  return (
                    <tbody>
                      <tr>
                        <td
                          className="br lm-60"
                          // @ts-ignore
                          rowSpan={elem?.subTraits?.length + 2}
                        >
                          <Box pad="15px 10px">{index + 1}</Box>
                        </td>
                        <td>
                          <Box pad="15px 10px">
                            <Text bold>{elem.name}</Text>
                          </Box>
                        </td>
                        <td>
                          <Box pad="15px 10px">Remark</Box>
                        </td>
                        <td width="80px">
                          <Box pad="15px 10px" align="right">
                            Rating
                          </Box>
                        </td>
                      </tr>
                      {elem?.subTraits?.map((sub, i) => {
                        const studentSubTrait = sub;
                        return (
                          <tr>
                            <td>
                              <Box pad="10px">{sub.name}</Box>
                            </td>
                            <td>
                              <Box pad="10px">{studentSubTrait && studentSubTrait.comments}</Box>
                            </td>
                            <td>
                              <Box pad="10px" align="center">
                                <strong>{studentSubTrait ? studentSubTrait.rating : '-'}</strong>
                              </Box>
                            </td>
                          </tr>
                        );
                      })}
                      <tr>
                        <td
                          // @ts-ignore
                          colSpan="3"
                        >
                          <Box pad="25px">
                            <Text block bold size="0.8em" color="#7A8599">
                              Subject teacher's comment
                            </Text>
                            <Spacer space="5px" />
                            <Text size="0.9em" italic block color="#7A8599">
                              <i>{elem?.subjectTeacherComment} </i>
                            </Text>
                          </Box>
                        </td>
                      </tr>
                    </tbody>
                  );
                })}
              </table>
              <div className="gb_comment">
                <Box>
                  <Text className="gb_comment_label" bold size="0.8em">
                    Form Teacher's comment
                  </Text>
                  <Spacer space="5px" />
                  <Text size="0.9em" italic block color="#7A8599">
                    <i>{formTeacherComment || results?.form_teacher_comments} </i>
                  </Text>
                </Box>

                <Box>
                  <Text className="gb_comment_label" bold size="0.8em">
                    Head Teacher's comment
                  </Text>
                  <Spacer space="5px" />
                  <Text size="0.9em" italic block color="#7A8599">
                    <i>{headTeacherComment || results?.principal_comments} </i>
                  </Text>
                </Box>
              </div>
            </div>
          </div>
        </ResultBookLayout>

        <ModalFooter>
          <Box pad="20px 40px" align="right">
            <Button pale color={Theme.PrimaryGrey} fontColor={Theme.PrimaryGrey} onClick={close}>
              <Text>Close</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default StudentSubjectTraits;

// {
//   results?.scores?.map((trait, index) => {
//     const scoreObj = assessment?.scores?.find((s) => s?.subject_trait?.id === trait?.id);
//     return (
//       <Box key={index} margin="10px 0">
//         <Box
//           style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
//           borderRadius={Theme.PrimaryRadius}
//         >
//           <Box pad="20px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
//             <Text fontWeight="600" size="18px">
//               {trait?.title}
//             </Text>
//           </Box>
//           <Box pad="20px">
//             {skill_rating_definitions?.map((rate, rateIndex) => {
//               const isActive = scoreObj?.id === rate?.id; // TODO: Update logic to use id for check
//               return (
//                 <Button
//                   key={rateIndex}
//                   color={isActive ? Theme.PrimaryGreen : '#e5e7eb'}
//                   style={{
//                     margin: ' 0 5px 5px 0',
//                     color: isActive ? '#FFFFFF' : Theme.PrimaryFontColor,
//                   }}
//                   iconLeft={<i className="saf-archive-tick" />}
//                   // onClick={() => handleSelect(rate, trait)}
//                 >
//                   {rate?.remark}
//                 </Button>
//               );
//             })}
//           </Box>
//         </Box>
//       </Box>
//     );
//   });
// }

// <Box width="100%" pad="40px 0 0 0">
//   <Input
//     block
//     label="Comment"
//     placeholder="Enter comment..."
//     value={assessment?.comments}
//     type="text"
//     onChange={(e) => handleComment(e)}
//   />
// </Box>;
