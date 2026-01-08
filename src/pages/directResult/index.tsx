import { Box, Button, Loader, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useAllTermsGet from 'general-hooks/term-hooks/useAllTermsGet';
import useParentGet from 'general-hooks/useParentGet';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import { StudentResultsComponent } from 'pages/parents/results';
import { ProfileImg } from 'pages/staff-management/styles';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { setCurrentUserDetails } from 'redux/users/actions';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { getUrlParam, nameOrder } from 'utils/utils';

const DirectResult = () => {
  const { id } = useParams();
  const termId = getUrlParam('term');
  const dispatch = useDispatch();
  const history = useNavigate();

  const { schoolInfo, loadingSchoolInfo } = useSchoolInfoGet();
  const { loadingParent, parent } = useParentGet({ id });
  const { loading, terms } = useAllTermsGet({});
  const term = terms.find(({ term_id }) => term_id === termId);

  useEffect(() => {
    if (parent) {
      dispatch(setCurrentUserDetails(parent));
    }
  }, [parent, dispatch]);

  const flexDirection = useBreakpointValue({
    base: 'column',
    md: 'row',
  });

  const margin = useBreakpointValue({
    base: '30px 0 0 10px',
    md: '',
  });

  return (
    <>
      <Box pad="20px 20px 0">
        <Button
          pale
          round
          iconLeft={<i className="saf-arrow-left-2" />}
          onClick={() => history('/login')}
        >
          {' '}
          <Text> Back to login </Text>{' '}
        </Button>
      </Box>
      <Box
        pad="20px"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexDirection,
        }}
      >
        <Box margin="20px 0 0 0" style={{ display: 'flex', alignItems: 'center' }}>
          <img src={schoolInfo?.basic_school_information_dto?.logo} alt="School logo" height="40" />
          <Box spaceLeft>
            <Text bold block size="22px" spaceTop>
              {schoolInfo?.basic_school_information_dto?.school_name}
            </Text>
            <Text>{schoolInfo?.basic_school_information_dto?.motto}</Text>
          </Box>
        </Box>

        <Box margin={margin}>
          <ProfileImg
            src={parent?.profile_pic}
            height="30px"
            width="30px"
            style={{ background: '#ececec', transition: 'all 0.3s ease-out' }}
          />
          <div>
            <Text bold block>
              {nameOrder({ data: parent })}
            </Text>
            <Text size="0.8em">{parent?.email}</Text>
          </div>
        </Box>
      </Box>

      <Box relative pad="10px" style={{ overflow: 'hidden', minHeight: '100vh' }}>
        <Box pad="10px 10px">
          <Box
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
            }}
          ></Box>

          <Box>
            {loadingParent || loadingSchoolInfo || loading ? (
              <Box pad="150px 0">
                <Loader section color={Theme.PrimaryColor} />
              </Box>
            ) : (
              <StudentResultsComponent defaultTerm={term} />
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default DirectResult;
