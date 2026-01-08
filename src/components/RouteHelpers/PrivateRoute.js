import { connect } from 'react-redux';
import { Route } from 'react-router-dom';
import { selectAccessToken, selectIsLoggedIn } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import AuthRedirect from '../AuthRedirect';

const PrivateRoute = ({ isLoggedIn, accessToken, component: Component, ...rest }) => (
  <Route
    {...rest}
    component={(props) => (accessToken && isLoggedIn ? <Component {...props} /> : <AuthRedirect />)}
  />
);

const mapStateToProps = createStructuredSelector({
  isLoggedIn: selectIsLoggedIn,
  accessToken: selectAccessToken,
});

export default connect(mapStateToProps)(PrivateRoute);
