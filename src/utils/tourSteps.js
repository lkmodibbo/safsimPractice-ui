export const getWelcomeTourSteps = ({
  viewFeeSettings,
  viewSettings,
  viewAcademicSettings,
  fees,
  academics,
}) => {
  const steps = [
    {
      target: '.flexi-side-content',
      content: (
        <div>
          <h3>Menu</h3>
          <p>
            This is your side menu, where you perform major functions, such as staff , student and
            parent management. It's also where you track fees payments, monitor class activities by
            teachers and see students' performance.
          </p>
        </div>
      ),
      disableBeacon: true,
      placement: 'right',
      privilege: true,
    },
    {
      target: '.settings',
      content: (
        <div>
          <h3>Configuration</h3>
          <p>
            As an administrator, clicking on the configuration opens a drawer by your right where
            you perform most of the configurations setup.
          </p>
        </div>
      ),
      disableBeacon: true,
      name: 'setting',
      privilege: viewFeeSettings || viewSettings || viewAcademicSettings,
    },
    {
      target: '.sessions-and-terms',
      content: (
        <div>
          <h3>Sessions & Terms</h3>
          <p>
            This is where you configure your sessions & terms and also set the required grading &
            assessment formats the term in use.
          </p>
        </div>
      ),
      disableBeacon: true,
      placement: 'left',
      privilege: viewSettings,
    },
    {
      target: '.school-setup',
      content: (
        <div>
          <h3>School Setup</h3>
          <p>
            You can setup your school information including logos, signatures, classes and
            event/notifications here.
          </p>
        </div>
      ),
      disableBeacon: true,
      placement: 'left',
      privilege: viewSettings,
    },
    {
      target: '.fees-setup',
      content: (
        <div>
          <h3>Fees Setup</h3>
          <p>
            This is where you configure your bank details and set school fees invoice in order to
            receive payments promptly.
          </p>
        </div>
      ),
      disableBeacon: true,
      placement: 'left',
      privilege: fees && viewFeeSettings,
    },
    {
      target: '.academic-setup',
      content: (
        <div>
          <h3>Academics Configuration Setup</h3>
          <p>
            This section allows you configure your schools subjects, assessments & grading formats,
            report templates as well as promotions.
          </p>
        </div>
      ),
      disableBeacon: true,
      placement: 'left',
      privilege: academics && viewAcademicSettings,
    },
  ].filter(({ privilege }) => privilege === true);

  return steps;
};

export const howToSteps = [
  {
    target: '.flexi-side-content',
    content: (
      <div>
        <h3>Navigate to Classes</h3>
        <p>
          Click on <b>classes</b> by the side menu to see your list of classes.
        </p>
      </div>
    ),
    disableBeacon: true,
    placement: 'right',
    name: 'classes',
  },
  {
    target: '.target1',
    content: (
      <div>
        <h3>Select a Class</h3>
        <p>On the classes page, select one of the classes assigned to you.</p>
      </div>
    ),
    disableBeacon: true,
    placement: 'top',
  },
  {
    target: 'body',
    content: (
      <div>
        <h3>Navigate to Attendance</h3>
        <p>To take attendance, navigate and click on the attendance tab.</p>
      </div>
    ),
    disableBeacon: false,
    placement: 'center',
    name: 'attendance',
  },
];

export const lessonPlanSteps = [
  {
    target: '.flexi-side-content',
    content: (
      <div>
        <h3>Navigate to Lesson Plan</h3>
        <p>
          Click on <b>Lesson Plan</b> by the side menu to see the lesson plan page.
        </p>
      </div>
    ),
    disableBeacon: true,
    placement: 'right',
    name: 'lesson_plan',
  },
  {
    target: '.add_week',
    content: (
      <div>
        <h3>Add Week</h3>
        <p>
          By clicking on the Add Week button, you will be able to set the <b>Weeks</b> for which
          lesson plans need to be developed. This will allow you to set due dates for lesson plan
          submission.
        </p>
      </div>
    ),
    disableBeacon: true,
    placement: 'bottom',
  },
  {
    target: '.new_template_button',
    content: (
      <div>
        <h3>Configure new template</h3>
        <p>
          This is where you configure how your school's lesson plan should look like. By clicking on{' '}
          <b>Configure new template button</b> you will be able to create lesson plan formats and
          apply them to different class levels for your teachers to adhere."
        </p>
      </div>
    ),
    disableBeacon: false,
    placement: 'bottom',
  },
  {
    target: 'body',
    content: (
      <div>
        <h3>Configure new template Page</h3>
        <p>In here you can configure new templates by going through sections, let's start.</p>
      </div>
    ),
    disableBeacon: true,
    placement: 'center',
    name: 'new_template',
  },
  {
    target: '.first_section',
    content: (
      <div>
        <h3>Template name and class level</h3>
        <p>
          The first section is to input the template name and select the class level that will use
          the template.
        </p>
      </div>
    ),
    disableBeacon: false,
    placement: 'bottom',
  },
  {
    target: '.second_section',
    content: (
      <div>
        <h3>DEFAULT FIELDS</h3>
        <p>
          These are <b>DEFAULT FIELDS</b> and they are automatically added to the template, so you
          don't have to change anything here'.
        </p>
      </div>
    ),
    disableBeacon: false,
    placement: 'top',
  },
  {
    target: '.third_section',
    content: (
      <div>
        <h3>LESSON PLAN CONTENT FIELDS</h3>
        <p>
          This section is where you can add lesson plan contents, you can add as much as fields you
          want by clicking on the <b>Add Field</b> button'.
        </p>
      </div>
    ),
    disableBeacon: false,
    placement: 'top',
  },
  {
    target: '.forth_section',
    content: (
      <div>
        <h3>LESSON PLAN CONTENT COLUMNS</h3>
        <p>
          This section is where you can add a lesson plan colums, by clicking on the{' '}
          <b>Add table customisation</b> button, you can add columns.'.
        </p>
      </div>
    ),
    disableBeacon: false,
    placement: 'top',
  },
  {
    target: '.firth_section',
    content: (
      <div>
        <h3>Save Button</h3>
        <p>Click this button to save the template'.</p>
      </div>
    ),
    disableBeacon: false,
    placement: 'bottom',
  },
];
