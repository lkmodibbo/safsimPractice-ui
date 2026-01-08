# SAFSIMS README

**SAFSIMS** (Simple, Affordable, and Flexible School Management System) is a school information management suite that provides tools for schools, parents, and teachers to get the most out of the primary and secondary school system for its most important components, students.

## Requirements

This project was bootstrapped using the following:

- ReactJS 16.13.1

- React-Redux

- Redux-Saga

- [Flexibull 2](https://www.npmjs.com/package/flexibull-2-0)

- Styled-Component

To run the development environment for this project, ensure to have the following installed:

- [Visual Studio Code](https://code.visualstudio.com/download) (optional but recommended)

- [Yarn](https://yarnpkg.com/lang/en/docs/install/)

- [Git](https://git-scm.com/downloads)

- [Node](https://nodejs.org/en/)

### Configuration

After cloning the project locally:

```bash

# enter project directory

$ cd safsims-ui

#login to npm to access flexibull2 package, get user

$ npm login

# install dependencies

$ yarn

# run project

$ yarn start

```

With no other application running, the project should run on [localhost](http://localhost:3000).

## Exposing your API

To get access to a newly created endpoint, run `yarn generate-client`.
This command would update the `src/generated/services` folder which holds all available REST endpoints.

Our API documentation can be found [here](http://safsimsapi.safsims-dev.com/swagger-ui/index.html#/)

## To test using a production build

```bash
$ yarn build

# open file: change all ICS tenanat id within the codebase to the current production tenant id

# serve the project on localhost using

$ npx serve -s build

```

## Contribution guidelines

Pull requests are welcome as long as they adhere to this convention:

- All new files should be written in typescript

- Pull requests are not made directly to the `master` branch, but to `develop`

- Pull requests should be prefixed with the corresponding JIRA ticket number

- Bulky pull requests should have a concise description

Code would be reviewed by developers on the team. A minimum of two approvals is required (one from a default reviewer) for approval.

## Whom do I talk to?

- Any SAFSIMS frontend developer or Product Manager

- Other community or team contact

## Reference Documentation (useful Links)

For further reference, please consider the following sections:

- [Create React App](https://reactjs.org/docs/create-a-new-react-app.html)

- [React Redux](https://react-redux.js.org/)

- [Redux Saga](https://redux-saga.js.org/)

- [Styled-components](https://styled-components.com/docs/basics)

- [Thinking in React](https://reactjs.org/docs/thinking-in-react.html)

- [Moment](https://momentjs.com/docs/)

- [Reselect](https://github.com/reduxjs/reselect)

- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
