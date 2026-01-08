import { school_id } from './constants';

const redirect_url = {
  development: {
    API_BASE_URL:
      school_id === 'ICS'
        ? 'http://localhost:3000'
        : `http://${school_id}.safsims.flexisafapps-dev.com`,
  },
  staging: {
    API_BASE_URL: `https://${school_id}.safsims.flexisafapps-stage.com`,
  },
  production: {
    API_BASE_URL: `https://${school_id}.safsims.com`,
  },
};

export default redirect_url[process.env.REACT_APP_ENV || process.env.NODE_ENV];
