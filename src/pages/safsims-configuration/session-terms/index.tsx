import { Box, Tabs } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import useSubscriptionDetail from 'general-hooks/useSubscriptionDetail';
import { useEffect } from 'react';
import { connect, useSelector } from 'react-redux';
import { fetchAllTermDefStart } from 'redux/configuration/actions';
import { selectTermDefinition } from 'redux/configuration/selector';
import { selectSessionsActiveTab } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import InitializeSessionAndTerm from './session-initialization';
import Term from './term';

const SessionsAndTerms = ({ fetchAllTermDefinitions, termDefinitionList }) => {
  useEffect(() => {
    fetchAllTermDefinitions();
  }, [fetchAllTermDefinitions]);

  const sessionsActiveTab = useSelector(selectSessionsActiveTab);

  const { isSubscriptionUser, subscriptionDetail, initResponse } = useSubscriptionDetail();
  console.log({ isSubscriptionUser, subscriptionDetail, initResponse });

  return (
    <Box pad="30px 20px">
      <BreadCrumbs
        links={[{ path: `/configurations`, text: 'Configurations' }]}
        last={`Sessions & Term`}
      />
      <Tabs padContent="35px 0 0 0">
        <div
          // @ts-ignore
          label="Sessions"
          persist={false}
        >
          <InitializeSessionAndTerm />
        </div>

        <div
          // @ts-ignore
          label="Term Definitions"
          persist={false}
        >
          <Term termDefinitionList={termDefinitionList} />
        </div>
      </Tabs>
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  termDefinitionList: selectTermDefinition,
});

const mapDispatchToProps = (dispatch) => ({
  fetchAllTermDefinitions: () => dispatch(fetchAllTermDefStart()),
});

export default connect(mapStateToProps, mapDispatchToProps)(SessionsAndTerms);
