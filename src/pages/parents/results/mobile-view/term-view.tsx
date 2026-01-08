import { Avatar, Box, Loader, PageTitle, Text } from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  selectCurrentSession,
  selectCurrentTermDescription,
  selectCurrentTermObject,
} from 'redux/configuration/selector';
import { handleCurrentStudentAction } from 'redux/parent/actions';
import { getUrlParam } from 'utils/utils';

type IStudentProps = {
  name: string;
  id: string;
  student_id: string;
  photo: string;
  firstName: string;
  class_level_name: string;
  arm_name: string;
  class_level_id: string;
  early_years: boolean;
};

type ITermViewMoibleProps = {
  students: IStudentProps[];
  isLoading: boolean;
};

const TermviewMobile = ({ students, isLoading }: ITermViewMoibleProps) => {
  const currentSession = useSelector(selectCurrentSession);
  const currentTermDescription = useSelector(selectCurrentTermDescription);
  const currentTermObj = useSelector(selectCurrentTermObject);
  const urlTerm = getUrlParam('term');

  const { currentTerm } = useCurrentTermGet();

  const history = useNavigate();
  const dispatch = useDispatch();

  const handleSingleResultPage = (item) => {
    dispatch(handleCurrentStudentAction(item));
    history(
      `/single-result/${item?.id}?studentId=${item?.id}&term=${urlTerm || currentTermObj?.id}`,
    );
  };

  return (
    <Box pad="0 0 80px 0">
      <PageTitle>
        <Text size={Theme.H6}>Results</Text>
      </PageTitle>

      {isLoading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box>
          <Box margin="0 20px">
            <Text>
              {' '}
              <i className="saf-calendar-1" /> Current Session{' '}
            </Text>
            <Text
              bold
              block
              size="22px"
              style={{
                marginTop: '10px',
                marginBottom: '30px',
              }}
            >
              {currentSession}
            </Text>
          </Box>
          <Box
            style={{
              borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
            }}
          >
            <Box
              pad="20px"
              display="flex"
              style={{
                borderBottom: `1px dashed ${Theme.PrimaryBorderColor}`,
                alignItems: 'center',
              }}
            >
              <Box width="90%">
                <Text style={{ marginBottom: '5px' }} block>
                  Current Term
                </Text>
                <Text>
                  <i className="saf-calendar-1" /> {currentTermDescription} - {currentSession}
                </Text>
              </Box>
            </Box>
            <Box pad="20px">
              {students.length ? (
                <>
                  {students.map((elem) => {
                    return (
                      <Box
                        background="#FFF"
                        margin="0 0 15px"
                        style={{
                          border: `1px solid ${Theme.PrimaryBorderColor}`,
                          borderRadius: Theme.SecondaryRadius,
                        }}
                        onClick={() => handleSingleResultPage(elem)}
                      >
                        <Box pad="15px">
                          <Box display="flex" style={{ alignItems: 'center' }}>
                            <Box width="90%" display="flex" style={{ alignItems: 'center' }}>
                              <Avatar round size="30px" src={elem.photo} name={elem.name} />
                              <Box>
                                <Text block style={{ marginLeft: '5px' }}>
                                  {elem.name}
                                </Text>
                                <Text size="10px" style={{ marginLeft: '5px' }}>
                                  {elem.student_id}
                                </Text>
                              </Box>
                            </Box>
                            <Box width="10%">
                              <Box
                                pad="8px"
                                background="transparent"
                                style={{
                                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                                  borderRadius: Theme.PrimaryRadius,
                                }}
                                onClick={() => handleSingleResultPage(elem)}
                                align="center"
                              >
                                <i className="saf-arrow-right-3" />
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                        <Box
                          display="flex"
                          style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
                        >
                          <Box
                            background="#FAF8F9"
                            width="50%"
                            pad="15px"
                            style={{
                              borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                              borderRadius: ` 0 0 0 ${Theme.SecondaryRadius}`,
                            }}
                          >
                            <Text uppercase block size="10px">
                              Class Level
                            </Text>
                            <Text bold size="14px">
                              {elem.class_level_name}
                            </Text>
                          </Box>
                          <Box
                            background="#FAF8F9"
                            width="50%"
                            pad="15px"
                            style={{ borderRadius: ` 0 0 ${Theme.SecondaryRadius} 0` }}
                          >
                            <Text uppercase block size="10px">
                              Class arm
                            </Text>
                            <Text bold size="14px">
                              {elem.arm_name}
                            </Text>
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                </>
              ) : (
                <CustomEmptyState
                  image={StudentEmpty}
                  title="You have no registered Ward"
                  info="Contact the school admin for further details"
                />
              )}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default TermviewMobile;
