import React from 'react';

const PermissionChecker = (props) => {
  return props.permission === true ? props.children : null;
};

export default PermissionChecker;
