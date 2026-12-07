export const INITIAL_USER = {
  name: 'Bisma Younas',
  username: 'Bisma',
  email: 'bismayounas890@gmail.com',
  title: 'UI/UX Designer',
  country: 'Pakistan',
};

export const INITIAL_PROJECTS = [
  {
    id: '1',
    name: 'Website Redesign',
    client: 'Acme Corp',
    dueDate: 'Due 15 Oct 2026',
    budget: '$1,200',
    status: 'Active',
    progress: 60,
    tasksCompleted: 6,
    tasksTotal: 10,
  },
  {
    id: '2',
    name: 'Mobile App UI',
    client: 'BrightTech',
    dueDate: 'Due 30 Oct 2026',
    budget: '$2,500',
    status: 'Active',
    progress: 20,
    tasksCompleted: 2,
    tasksTotal: 10,
  },
  {
    id: '3',
    name: 'Social Media Design',
    client: 'Freelance',
    dueDate: 'Due 10 Sep 2026',
    budget: '$500',
    status: 'Completed',
    progress: 100,
    tasksCompleted: 8,
    tasksTotal: 8,
  },
];

export const INITIAL_TASKS = [
  {
    id: 't1',
    title: 'Finalize Landing Page',
    project: 'Elite Drives',
    timeLabel: 'Today · 10:00 AM',
    badge: 'Done',
    priority: 'Low',
    done: true,
  },
  {
    id: 't2',
    title: 'Send Client Proposal',
    project: 'Brand Identity',
    timeLabel: 'Today · 2:00 PM',
    badge: 'High',
    priority: 'High',
    done: false,
  },
];